# Download a pinned third-party archive, retrying transient failures.
#
# Dot-sourced by packaging/foobar/fetch-sdk.ps1 and packaging/spout/fetch-sdk.ps1.
# A single refused connection or reset from the upstream host otherwise fails the
# whole CI job on a push that changed nothing near it. The caller still checks the
# SHA-256 afterwards: a retry only ever fetches the same pinned URL, and the hash
# check is what decides whether the bytes are trusted.
#
# Every failed attempt deletes whatever partial file it left, so the caller's
# "reuse the archive if present" branch can never pick up a truncated download.

function Invoke-PinnedDownload {
    param(
        [Parameter(Mandatory)][string]$Uri,
        [Parameter(Mandatory)][string]$OutFile,
        [int]$Attempts = 4
    )

    # Windows PowerShell 5.1's Invoke-WebRequest negotiates TLS 1.0 by default
    # against a server that requires 1.2, which surfaces as a bare "connection
    # closed" rather than as a protocol error.
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    # The progress bar makes 5.1's Invoke-WebRequest an order of magnitude
    # slower and renders as noise in a CI log.
    $priorProgress = $ProgressPreference
    $ProgressPreference = "SilentlyContinue"
    try {
        # Waits between attempts: 5 s, 20 s, 60 s - about 85 s total, long enough
        # to ride out a host restart, short enough that a real outage still fails
        # the job within a couple of minutes.
        $delays = @(5, 20, 60)
        for ($attempt = 1; $attempt -le $Attempts; $attempt++) {
            try {
                Invoke-WebRequest -Uri $Uri -OutFile $OutFile -UseBasicParsing
                return
            }
            catch {
                if (Test-Path $OutFile) { Remove-Item -Force $OutFile }
                if ($attempt -ge $Attempts) { throw }
                $wait = $delays[[Math]::Min($attempt - 1, $delays.Count - 1)]
                Write-Host "    attempt $attempt of $Attempts failed: $($_.Exception.Message)"
                Write-Host "    retrying in $wait s"
                Start-Sleep -Seconds $wait
            }
        }
    }
    finally {
        $ProgressPreference = $priorProgress
    }
}

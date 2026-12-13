param([string[]]$Lines)

$ErrorActionPreference = 'Stop'
if (!$PSBoundParameters.ContainsKey('Lines')) {
    $Lines = & "$env:SystemRoot\System32\netstat.exe" -ano
    if ($LASTEXITCODE -ne 0) { throw 'Windows could not list connections' }
}

$owners = @{}
$rows = foreach ($line in $Lines) {
    if ($line -notmatch '^\s*TCP\s+(\S+):(\d+)\s+\S+:0\s+\S+\s+(\d+)\s*$') { continue }
    $address = $Matches[1]
    $port = [int]$Matches[2]
    $owner = [int]$Matches[3]

    if (!$owners.ContainsKey($owner)) {
        $process = Get-Process -Id $owner -ErrorAction SilentlyContinue
        if (!$process) { continue }
        $start = ''
        try { $start = $process.StartTime.ToUniversalTime().Ticks.ToString() } catch {}
        $owners[$owner] = @{
            name = $process.ProcessName
            started = $start
            memory = $process.WorkingSet64
            cpu = [double]$process.CPU
        }
    }

    $item = $owners[$owner]
    [pscustomobject]@{
        address = $address
        port = $port
        pid = $owner
        name = $item.name
        started = $item.started
        memory = $item.memory
        cpu = $item.cpu
    }
}

[Console]::OutputEncoding = [Text.Encoding]::UTF8
ConvertTo-Json -InputObject @($rows) -Compress

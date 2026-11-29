param([string]$Path, [string]$RightClickClient, [string]$DragFromClient, [string]$DragToClient)

$window = Get-Process -Name Code |
    Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -like '*Extension Development Host*' } |
    Select-Object -First 1

if (-not $window) { throw 'VS Code Extension Development Host window not found.' }

if ($RightClickClient -or $DragFromClient) {
    Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class WorkbenchCoordinates {
    [StructLayout(LayoutKind.Sequential)]
    public struct Point { public int X; public int Y; }
    [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr hwnd, ref Point point);
    [DllImport("user32.dll")] public static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
}
'@
    $previous = [WorkbenchCoordinates]::SetThreadDpiAwarenessContext([IntPtr](-4))
    function Convert-ClientPoint([string]$Coordinates) {
        $xy = $Coordinates.Split(',')
        $point = [WorkbenchCoordinates+Point]::new()
        $point.X = [int]$xy[0]
        $point.Y = [int]$xy[1]
        [void][WorkbenchCoordinates]::ClientToScreen($window.MainWindowHandle, [ref]$point)
        "$($point.X),$($point.Y)"
    }
    if ($RightClickClient) {
        $point = Convert-ClientPoint $RightClickClient
        [void][WorkbenchCoordinates]::SetThreadDpiAwarenessContext($previous)
        winapp ui click --at $point -w $window.MainWindowHandle --right --json
    } else {
        $from = Convert-ClientPoint $DragFromClient
        $to = Convert-ClientPoint $DragToClient
        [void][WorkbenchCoordinates]::SetThreadDpiAwarenessContext($previous)
        winapp ui drag $from $to -w $window.MainWindowHandle --dwell-ms 500 --json
    }
} else {
    winapp ui screenshot -w $window.MainWindowHandle --capture-screen --output $Path --json
}
exit $LASTEXITCODE

Add-Type -AssemblyName System.Drawing

function Generate-Icon {
    param (
        [int]$size,
        [string]$outputPath
    )
    $bitmap = New-Object System.Drawing.Bitmap($size, $size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

    $bgBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 10, 10, 10))
    $graphics.FillRectangle($bgBrush, 0, 0, $size, $size)

    $innerBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 23, 23, 23))
    $padding = [int]($size * 0.08)
    $innerSize = $size - (2 * $padding)
    $graphics.FillEllipse($innerBrush, $padding, $padding, $innerSize, $innerSize)

    $font = New-Object System.Drawing.Font("Arial", [float]($size * 0.42), [System.Drawing.FontStyle]::Bold)
    $textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $format = New-Object System.Drawing.StringFormat
    $format.Alignment = [System.Drawing.StringAlignment]::Center
    $format.LineAlignment = [System.Drawing.StringAlignment]::Center

    $graphics.DrawString("L", $font, $textBrush, [float]($size / 2), [float]($size / 2), $format)

    $bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $graphics.Dispose()
    $bitmap.Dispose()
}

$dest192 = "c:\Users\tanis\OneDrive\Desktop\lifeOS\lifeos\public\icons\icon-192.png"
$dest512 = "c:\Users\tanis\OneDrive\Desktop\lifeOS\lifeos\public\icons\icon-512.png"

Generate-Icon -size 192 -outputPath $dest192
Generate-Icon -size 512 -outputPath $dest512

Write-Host "PNG icons generated successfully."

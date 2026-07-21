import { pack3mfFromConfig } from 'bambu-3mf'
import type { StlSettings } from '../types'

function hexToRgb(hex: string): string {
  hex = hex.replace('#', '')
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('')
  return `#${hex.substring(0, 6).toUpperCase()}`
}

export async function generate3MF(builder: any, settings: StlSettings): Promise<Blob> {
  const partsList = ['base', 'qr', 'border', 'text']
  const colors = [
    hexToRgb(settings.baseColor || '#3b82f6'),
    hexToRgb(settings.qrColor || '#ffffff'),
    hexToRgb(settings.borderColor || '#3b82f6'),
    hexToRgb(settings.textColor || '#ffffff')
  ]

  const objects: any[] = []

  for (let i = 0; i < partsList.length; i++) {
    const partName = partsList[i]
    const triangles = builder.parts[partName]
    if (!triangles || triangles.length === 0) continue

    // Convert Z-up to Y-up for bambu-3mf (which internally rotates Y-up to Z-up)
    // Map: X_yup = X_zup, Y_yup = Z_zup, Z_yup = -Y_zup
    // Note: The triangles array from ModelBuilder has stride 12 (3 normal floats + 9 vertex floats)
    const position = new Float32Array((triangles.length / 12) * 9)
    let pIdx = 0
    for (let j = 0; j < triangles.length; j += 12) {
      for (let v = 0; v < 3; v++) { // 3 vertices per triangle
        const base = j + 3 + v * 3
        position[pIdx++] = triangles[base]           // X
        position[pIdx++] = triangles[base + 2]       // Y <- Z
        position[pIdx++] = -triangles[base + 1]      // Z <- -Y
      }
    }

    objects.push({
      name: partName,
      geometry: { position },
      extruder: i + 1 // 1-based extruder slot
    })
  }

  const projectSettings = {
    printer_model: "Bambu Lab A1",
    default_print_profile: "0.20mm Standard @BBL A1",
    printer_settings_id: "Bambu Lab A1 0.4 nozzle",
    filament_colour: colors,
    filament_type: ["PLA", "PLA", "PLA", "PLA"],
    filament_name: [
      "Bambu PLA Basic",
      "Bambu PLA Basic",
      "Bambu PLA Basic",
      "Bambu PLA Basic"
    ],
    filament_settings_id: [
      "Bambu PLA Basic @BBL A1",
      "Bambu PLA Basic @BBL A1",
      "Bambu PLA Basic @BBL A1",
      "Bambu PLA Basic @BBL A1"
    ]
  }

  const zipBytes = pack3mfFromConfig(
    { projectSettings: JSON.stringify(projectSettings) },
    objects,
    { title: 'QRCode_Tag' },
    { 
      assembleAsOne: true,
      filaments: colors 
    }
  )

  return new Blob([zipBytes], { type: 'application/vnd.ms-package.3dmanufacturing-3dmodel+xml' })
}

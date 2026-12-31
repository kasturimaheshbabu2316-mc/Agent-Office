/**
 * 3D Voxel Office Environment
 * Creates a pixel-art style office workspace using Three.js
 */

import * as THREE from 'three'

export interface OfficeLayout {
  floorSize: { width: number; depth: number }
  walls: Array<{
    position: [number, number, number]
    rotation: number
    size: [number, number]
  }>
  desks: Desk[]
  positions: Record<string, { x: number; y: number; z: number }>
}

export interface Desk {
  id: string
  position: { x: number; y: number; z: number }
  width: number
  depth: number
  height: number
  agentName?: string
  currentTask?: string
}

export function createOfficeLayout(agentCount: number = 4): OfficeLayout {
  const deskSpacing = 4

  const desks: Desk[] = []
  const positions: Record<string, { x: number; y: number; z: number }> = {}

  // Create desks in a grid
  const rows = Math.ceil(agentCount / 2)
  const cols = 2

  const agentNames = [
    'InformationGatherAgent',
    'DataCleanerAgent',
    'DesignerAgent',
    'FormatAgent',
  ]

  for (let i = 0; i < agentCount; i++) {
    const row = Math.floor(i / cols)
    const col = i % cols

    const x = (col - 0.5) * deskSpacing
    const z = row * deskSpacing

    const agentName = agentNames[i]
    const desk: Desk = {
      id: `desk-${i}`,
      position: { x, y: 0.5, z },
      width: 2,
      depth: 1,
      height: 0.8,
      agentName,
    }
    desks.push(desk)
    positions[agentName] = { x, y: 1, z }
  }

  const centerX = (cols - 1) * deskSpacing / 2
  const centerZ = (rows - 1) * deskSpacing / 2

  return {
    floorSize: {
      width: Math.max(10, cols * deskSpacing + 4),
      depth: Math.max(8, rows * deskSpacing + 4),
    },
    walls: [
      // Front wall
      { position: [0, 2, -centerZ - 2], rotation: 0, size: [12, 3, 0.1] },
      // Back wall
      { position: [0, 2, centerZ + 2], rotation: 0, size: [12, 3, 0.1] },
      // Left wall
      { position: [-centerX - 2, 2, 0], rotation: Math.PI / 2, size: [0.1, 3, 8] },
      // Right wall
      { position: [centerX + 2, 2, 0], rotation: Math.PI / 2, size: [0.1, 3, 8] },
    ],
    desks,
    positions,
  }
}

export function createDeskGeometry(desk: Desk): THREE.Mesh {
  const group = new THREE.Group()

  // Desk top
  const topGeometry = new THREE.BoxGeometry(desk.width, 0.1, desk.depth)
  const topMaterial = new THREE.MeshStandardMaterial({ color: 0x8b4513 })
  const top = new THREE.Mesh(topGeometry, topMaterial)
  top.position.y = desk.height
  group.add(top)

  // Desk legs
  const legGeometry = new THREE.BoxGeometry(0.1, desk.height, 0.1)
  const legMaterial = new THREE.MeshStandardMaterial({ color: 0x654321 })

  const legPositions = [
    [-(desk.width / 2 - 0.2), desk.height / 2, -(desk.depth / 2 - 0.2)],
    [(desk.width / 2 - 0.2), desk.height / 2, -(desk.depth / 2 - 0.2)],
    [-(desk.width / 2 - 0.2), desk.height / 2, desk.depth / 2 - 0.2],
    [(desk.width / 2 - 0.2), desk.height / 2, desk.depth / 2 - 0.2],
  ]

  legPositions.forEach(pos => {
    const leg = new THREE.Mesh(legGeometry, legMaterial)
    leg.position.set(pos[0], desk.height / 2, pos[2])
    group.add(leg)
  })

  // Status indicator
  if (desk.agentName) {
    const indicatorGeometry = new THREE.SphereGeometry(0.15, 8, 8)
    const indicatorMaterial = new THREE.MeshBasicMaterial({ color: 0xffd700 })
    const indicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial)
    indicator.position.set(desk.position.x, desk.height + 0.3, desk.position.z)
    group.add(indicator)
  }

  group.position.set(desk.position.x, 0, desk.position.z)

  return group
}

export function createVoxelAgent(
  position: { x: number; y: number; z: number },
  color: number = 0x00aaff,
): THREE.Mesh {
  const size = 0.4

  // Head
  const headGeometry = new THREE.BoxGeometry(size, size, size)
  const headMaterial = new THREE.MeshStandardMaterial({ color })
  const head = new THREE.Mesh(headGeometry, headMaterial)
  head.position.set(position.x, position.y + 0.5, position.z)

  // Body
  const bodyGeometry = new THREE.BoxGeometry(size * 1.2, size * 1.5, size)
  const body = new THREE.Mesh(bodyGeometry, headMaterial)
  body.position.set(position.x, position.y, position.z)

  // Arms
  const armGeometry = new THREE.BoxGeometry(size * 0.2, size, size * 0.4)
  const leftArm = new THREE.Mesh(armGeometry, headMaterial)
  leftArm.position.set(position.x - size * 0.7, position.y + 0.2, position.z)
  const rightArm = new THREE.Mesh(armGeometry, headMaterial)
  rightArm.position.set(position.x + size * 0.7, position.y + 0.2, position.z)

  // Legs
  const legGeometry = new THREE.BoxGeometry(size * 0.3, size, size * 0.3)
  const leftLeg = new THREE.Mesh(legGeometry, headMaterial)
  leftLeg.position.set(position.x - size * 0.15, position.y - 0.4, position.z)
  const rightLeg = new THREE.Mesh(legGeometry, headMaterial)
  rightLeg.position.set(position.x + size * 0.15, position.y - 0.4, position.z)

  const group = new THREE.Group()
  group.add(head, body, leftArm, rightArm, leftLeg, rightLeg)

  return group as unknown as THREE.Mesh
}

export const AGENT_COLORS: Record<string, number> = {
  InformationGatherAgent: 0x4fc3f7,
  DataCleanerAgent: 0x81c784,
  DesignerAgent: 0xffca28,
  FormatAgent: 0xef5350,
}
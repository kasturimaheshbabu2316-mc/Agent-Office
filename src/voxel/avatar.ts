/**
 * Agent avatar with animations
 */

import * as THREE from 'three'
import { AGENT_COLORS, type Desk } from './office'

export interface AgentAvatar {
  group: THREE.Group
  mesh: THREE.Mesh
  status: 'idle' | 'walking' | 'working'
  targetDesk?: Desk
  currentTask?: string
}

export function createAgentAvatar(agentName: string): AgentAvatar {
  const color = AGENT_COLORS[agentName] || 0x00aaff
  const size = 0.3

  const geometry = new THREE.BoxGeometry(size, size, size)
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.3,
  })

  const mesh = new THREE.Mesh(geometry, material) as THREE.Mesh & { userData: { agentName: string } }
  mesh.userData.agentName = agentName

  const group = new THREE.Group()
  group.add(mesh)

  return {
    group,
    mesh,
    status: 'idle',
  }
}

export function updateAgentState(
  avatar: AgentAvatar,
  task: string | undefined,
): void {
  avatar.currentTask = task
  avatar.status = task ? 'working' : 'idle'

  // Update color based on status
  const baseColor = AGENT_COLORS[avatar.mesh.userData.agentName] || 0x00aaff

  if (task) {
    avatar.mesh.material = new THREE.MeshStandardMaterial({
      color: baseColor,
      emissive: new THREE.Color(baseColor).multiplyScalar(0.5),
      emissiveIntensity: 0.8,
    })
  } else {
    avatar.mesh.material = new THREE.MeshStandardMaterial({
      color: baseColor,
      emissive: 0x1a1a1a,
      emissiveIntensity: 0.2,
    })
  }
}

export function moveAgentTo(
  avatar: AgentAvatar,
  targetPosition: { x: number; y: number; z: number },
  speed: number = 0.01,
): boolean {
  const pos = avatar.group.position
  const dx = targetPosition.x - pos.x
  const dy = targetPosition.y - pos.y
  const dz = targetPosition.z - pos.z

  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)

  if (distance < 0.01) {
    return true // Arrived
  }

  // Move towards target
  pos.x += dx * speed
  pos.y += dy * speed
  pos.z += dz * speed

  avatar.status = 'walking'
  return false // Not arrived yet
}

export function createAgentIndicator(agentName: string): THREE.Mesh {
  const color = AGENT_COLORS[agentName] || 0x00aaff

  const geometry = new THREE.SphereGeometry(0.2, 8, 8)
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.8,
  })

  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(0, 1, 0)

  return mesh
}
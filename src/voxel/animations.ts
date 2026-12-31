/**
 * Animation system for the voxel office
 */

import * as THREE from 'three'
import { type AgentAvatar, updateAgentState } from './avatar'
import type { AgentResult } from '../agents/types'

export interface AnimationState {
  time: number
  frameCount: number
}

export interface AnimatedObject {
  mesh: THREE.Object3D
  update: (deltaTime: number, state: AnimationState) => void
}

export class AnimationManager {
  private objects: AnimatedObject[] = []
  private state: AnimationState = { time: 0, frameCount: 0 }

  add(object: AnimatedObject): void {
    this.objects.push(object)
  }

  remove(object: AnimatedObject): void {
    this.objects = this.objects.filter(o => o !== object)
  }

  update(deltaTime: number): void {
    this.state.time += deltaTime
    this.state.frameCount++

    this.objects.forEach(obj => {
      obj.update(deltaTime, this.state)
    })
  }
}

export function createPulsingAnimation(mesh: THREE.Mesh, speed: number = 2, intensity: number = 0.1): () => void {
  let startTime = performance.now()

  return () => {
    const elapsed = (performance.now() - startTime) / 1000
    const scale = 1 + Math.sin(elapsed * speed) * intensity
    mesh.scale.setScalar(scale)
  }
}

export function createRotatingAnimation(mesh: THREE.Mesh, speed: number = 0.5): () => void {
  return () => {
    mesh.rotation.y += speed * 0.01
  }
}

export function createBounceAnimation(mesh: THREE.Mesh, height: number = 0.1, speed: number = 3): () => void {
  let startTime = performance.now()

  return () => {
    const elapsed = (performance.now() - startTime) / 1000
    mesh.position.y = mesh.userData.originalY ?? 0
    if (mesh.userData.originalY === undefined) {
      mesh.userData.originalY = mesh.position.y
    }
    mesh.position.y += Math.abs(Math.sin(elapsed * speed)) * height
  }
}

export function createResultsAnimation(
  avatars: Map<string, AgentAvatar>,
  results: AgentResult[],
): void {
  results.forEach(result => {
    if (result.status === 'ok' && result.recordsTouched > 0) {
      const avatar = avatars.get(result.agent)
      if (avatar) {
        // Pulse effect for success
        const originalScale = avatar.mesh.scale.clone()
        let pulsePhase = 0

        avatar.mesh.material = new THREE.MeshStandardMaterial({
          color: 0x00ff00,
          emissive: 0x004400,
          emissiveIntensity: 0.5,
        })

        // Animate pulse
        const animate = () => {
          pulsePhase += 0.05
          const scale = originalScale.clone().multiplyScalar(1 + Math.sin(pulsePhase) * 0.1)
          avatar.mesh.scale.copy(scale)

          if (pulsePhase < Math.PI * 2) {
            requestAnimationFrame(animate)
          } else {
            avatar.mesh.material = new THREE.MeshStandardMaterial({
              color: 0x00aaff,
              emissive: 0x001a33,
              emissiveIntensity: 0.3,
            })
          }
        }
        animate()
      }
    }
  })
}

export function createStatusLightAnimation(
  sphere: THREE.Mesh,
  status: 'success' | 'error' | 'working',
): void {
  const colors = {
    success: 0x00ff00,
    error: 0xff0000,
    working: 0xffff00,
  }

  sphere.material = new THREE.MeshBasicMaterial({
    color: colors[status],
    transparent: true,
    opacity: 0.8,
  })

  // Pulsing animation
  let phase = 0
  const pulse = () => {
    phase += 0.1
    (sphere.material as THREE.MeshBasicMaterial).opacity = 0.8 + Math.sin(phase) * 0.2
    requestAnimationFrame(pulse)
  }
  pulse()
}
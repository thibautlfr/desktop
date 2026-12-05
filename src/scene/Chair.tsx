import { DESK } from './dims'
import { Part } from './Part'

/**
 * The ergonomic chair: white frame, grey mesh, grey armrests, a headrest,
 * a chrome five-star base. Faces the desk, turned a little towards the room.
 */
export function Chair() {
  const seatY = 0.5
  return (
    <group position={[DESK.centerX - 0.04, 0, DESK.front + 0.46]} rotation={[0, -0.38, 0]}>
      {/* Base. */}
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + 0.3
        return (
          <group key={i} rotation={[0, a, 0]}>
            <Part
              shape={{ box: [0.3, 0.03, 0.04], radius: 0.012 }}
              position={[0.15, 0.075, 0]}
              rotation={[0, 0, 0.12]}
              tint="chrome"
            />
            <Part shape={{ sphere: [0.03, 14] }} scale={[1, 1, 0.7]} position={[0.29, 0.03, 0]} tint="black" />
          </group>
        )
      })}
      <Part shape={{ cylinder: [0.045, 0.05, 0.05, 20] }} position={[0, 0.1, 0]} tint="chrome" />
      <Part shape={{ cylinder: [0.024, 0.024, 0.3, 16] }} position={[0, 0.26, 0]} tint="chrome" />
      <Part shape={{ box: [0.2, 0.05, 0.22], radius: 0.015 }} position={[0, seatY - 0.07, 0.02]} tint="chairFrame" />

      {/* Seat: frame and mesh. */}
      <Part shape={{ box: [0.5, 0.05, 0.48], radius: 0.022 }} position={[0, seatY - 0.02, 0]} tint="chairFrame" />
      <Part shape={{ box: [0.43, 0.02, 0.42], radius: 0.008 }} position={[0, seatY + 0.008, -0.01]} tint="chairMesh" />

      {/* Armrests. */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.27, seatY, 0.04]}>
          <Part shape={{ box: [0.045, 0.2, 0.05], radius: 0.015 }} position={[0, 0.08, 0.04]} tint="chairFrame" />
          <Part shape={{ box: [0.075, 0.035, 0.26], radius: 0.016 }} position={[0, 0.195, -0.02]} tint="chairPad" />
        </group>
      ))}

      {/* Back: a curved frame and a mesh panel, leaning back a little. */}
      <group position={[0, seatY + 0.02, 0.24]} rotation={[0.12, 0, 0]}>
        <Part shape={{ box: [0.07, 0.62, 0.05], radius: 0.022 }} position={[0, 0.3, 0.035]} tint="chairFrame" />
        <Part shape={{ box: [0.46, 0.6, 0.035], radius: 0.03 }} position={[0, 0.34, 0]} tint="chairFrame" />
        <Part shape={{ box: [0.4, 0.53, 0.02], radius: 0.012 }} position={[0, 0.345, -0.012]} tint="chairMesh" />
        {/* Lumbar pad. */}
        <Part shape={{ box: [0.3, 0.08, 0.03], radius: 0.014 }} position={[0, 0.16, -0.02]} tint="chairFrame" />
        {/* Headrest on its stem. */}
        <Part shape={{ box: [0.04, 0.16, 0.025], radius: 0.01 }} position={[0, 0.7, 0.03]} tint="chairFrame" />
        <group position={[0, 0.8, -0.01]} rotation={[-0.2, 0, 0]}>
          <Part shape={{ box: [0.3, 0.12, 0.045], radius: 0.022 }} tint="chairFrame" />
          <Part shape={{ box: [0.25, 0.085, 0.02], radius: 0.01 }} position={[0, 0, -0.015]} tint="chairMesh" />
        </group>
      </group>
    </group>
  )
}

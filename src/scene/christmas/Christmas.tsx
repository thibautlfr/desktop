import { Garland } from './Garland'
import { Tree } from './Tree'

/** Christmas in the room (src/season.ts): the tree and its presents, a garland along the walls. */
export function Christmas() {
  return (
    <group>
      <Tree />
      <Garland />
    </group>
  )
}

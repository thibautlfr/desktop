import { BakedRoom } from '../bake/BakedRoom'
import { useTheme } from '../theme/ThemeContext'
import { XMAS } from '../season'
import { CameraRig } from './CameraRig'
import { Christmas } from './christmas/Christmas'
import { Chair } from './Chair'
import { Desk } from './Desk'
import { DeskSetup } from './DeskSetup'
import { Effects } from './Effects'
import { Flag } from './Flag'
import { GameCabinet } from './cabinet/GameCabinet'
import { HintsDriver } from './hints'
import { Lamps } from './Lamps'
import { Lights } from './Lights'
import { Painting } from './Painting'
import { Posters } from './Posters'
import { RightWall } from './RightWall'
import { Room } from './Room'
import { Shelves } from './Shelves'
import { SkateDecks } from './SkateDecks'
import { Vinyls } from './Vinyls'

export function Experience() {
  const { theme } = useTheme()
  return (
    <>
      <Lights />
      <CameraRig />
      {theme.finish === 'baked' && <BakedRoom />}
      {/* Baked, these only draw what moves: the cat, the live screen. */}
      <Room />
      <Desk />
      <DeskSetup />
      <Shelves />
      <SkateDecks />
      <Painting />
      <Flag />
      <Posters />
      <Chair />
      <RightWall />
      <GameCabinet />
      <Vinyls />
      <Lamps />
      {XMAS && <Christmas />}
      <HintsDriver />
      <Effects />
    </>
  )
}

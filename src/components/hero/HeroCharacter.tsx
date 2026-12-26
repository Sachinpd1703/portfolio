import Character from "./character/Character";

type HeroCharacterProps = {
  active?: boolean;
};

export default function HeroCharacter({ active = true }: HeroCharacterProps) {
  return <Character active={active} />;
}

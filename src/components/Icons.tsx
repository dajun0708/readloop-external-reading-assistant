import {
  ArrowsClockwise,
  Books,
  GearSix,
  House,
  List,
  Notebook,
  Plus,
  X,
} from "@phosphor-icons/react";

interface IconProps {
  name:
    | "home"
    | "library"
    | "words"
    | "review"
    | "settings"
    | "plus"
    | "menu"
    | "close";
  size?: number;
}

const iconComponents = {
  home: House,
  library: Books,
  words: Notebook,
  review: ArrowsClockwise,
  settings: GearSix,
  plus: Plus,
  menu: List,
  close: X,
};

export function Icon({ name, size = 20 }: IconProps) {
  const Component = iconComponents[name];
  return <Component aria-hidden="true" size={size} weight="regular" />;
}

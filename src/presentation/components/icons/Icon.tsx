import { Image } from 'react-native';

import { icons, iconSize, type IconName } from '@/presentation/theme';

interface IconProps {
  name: IconName;
  size?: number;
}

/** Decorative: the control around it carries the label. */
export function Icon({ name, size = iconSize.md }: IconProps) {
  return (
    <Image
      accessible={false}
      source={icons[name]}
      resizeMode="contain"
      style={{ width: size, height: size }}
    />
  );
}

import { LabelButton, type LabelButtonProps } from './LabelButton';

interface SecondaryButtonProps extends LabelButtonProps {
  /** For actions that lose something. */
  isDangerous?: boolean;
}

export function SecondaryButton({ isDangerous = false, ...props }: SecondaryButtonProps) {
  return <LabelButton {...props} look={isDangerous ? 'danger' : 'stone'} />;
}

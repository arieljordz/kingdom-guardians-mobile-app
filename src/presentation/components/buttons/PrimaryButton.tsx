import { LabelButton, type LabelButtonProps } from './LabelButton';

/** The one action a screen wants the player to take. */
export function PrimaryButton(props: LabelButtonProps) {
  return <LabelButton {...props} look="gold" />;
}

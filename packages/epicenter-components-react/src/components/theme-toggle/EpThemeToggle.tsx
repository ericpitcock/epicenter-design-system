import { Moon02 } from '@ericpitcock/epicenter-icons-react/Moon02.jsx';
import { Sun02 } from '@ericpitcock/epicenter-icons-react/Sun02.jsx';

import { useTheme } from '../../hooks/useTheme';
import { EpButton } from '../button/EpButton';

export interface EpThemeToggleProps {
  className?: string;
}

/**
 * EpThemeToggle - An EpButton that flips between the light and dark themes
 *
 * Icon-only, so the label says what pressing it will do rather than what the
 * theme is now.
 */
export const EpThemeToggle = ({ className = '' }: EpThemeToggleProps) => {
  const { theme, toggleTheme } = useTheme();

  const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`;

  return (
    <EpButton
      className={className}
      ariaLabel={label}
      title={label}
      iconLeft={theme === 'dark' ? <Sun02 /> : <Moon02 />}
      onClick={toggleTheme}
    />
  );
};

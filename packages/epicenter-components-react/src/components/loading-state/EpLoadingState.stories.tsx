import {
  EpButton,
  EpContainer,
  EpDropdown,
  EpDropdownContent,
  EpDropdownTrigger,
  EpHeader,
  EpLoaderBars,
  EpLoaderBounce,
  EpLoaderDots,
  EpLoaderDualRing,
  EpLoaderFade,
  EpLoaderOrbit,
  EpLoaderPulse,
  EpLoaderScale,
  EpLoaderSpin,
  EpLoaderSquares,
  EpLoadingState,
  type EpLoadingSurface,
  EpMenu,
  EpMenuItem,
  EpTable,
} from '@ericpitcock/epicenter-components-react';
import { ArrowDown01 } from '@ericpitcock/epicenter-icons-react/ArrowDown01.jsx';
import { Refresh01 } from '@ericpitcock/epicenter-icons-react/Refresh01.jsx';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AnimatePresence, motion } from 'framer-motion';
import { type ComponentType, useEffect, useRef, useState } from 'react';
import { useArgs } from 'storybook/preview-api';

import { columns, fakeTableData } from '../../../storybook/data/tableData';
import { cssPropArgTypes, withCssProps } from '../../../storybook/helpers/cssProperties';
import { paddedBg } from '../../../storybook/helpers/decorators';

const loaderComponents: Record<string, ComponentType> = {
  Dots: EpLoaderDots,
  Spin: EpLoaderSpin,
  Pulse: EpLoaderPulse,
  Bounce: EpLoaderBounce,
  Bars: EpLoaderBars,
  'Dual Ring': EpLoaderDualRing,
  Fade: EpLoaderFade,
  Scale: EpLoaderScale,
  Orbit: EpLoaderOrbit,
  Squares: EpLoaderSquares,
};

const surfaces: EpLoadingSurface[] = [
  'aurora',
  'sheen',
  'horizon',
  'halo',
  'grain',
  'dither',
  'ripple',
  'scan',
  'moire',
  'mosaic',
];

const visibleColumns = columns.filter(column => column.key !== 'id');

const refreshMessages = {
  refresh: ['Refreshing data…'],
  clearAndFetch: [
    'Clearing local data…',
    'Fetching new data from our servers…',
  ],
  destroyAndFetch: [
    'Destroying everything…',
    'Fetching new data from our servers…',
    'Considering the repercussions of this action…',
  ],
};

type RefreshKind = keyof typeof refreshMessages;

const menuItems: { label: string; kind: RefreshKind }[] = [
  { label: 'Clear & Fetch', kind: 'clearAndFetch' },
  { label: 'Destroy & Fetch', kind: 'destroyAndFetch' },
];

// The page around the loading state, set up the way an app would: component
// properties in plain CSS
const pageStyles = `
  .ep-container {
    --ep-container-framed-offset: 60px;
    --ep-container-content-padding: 0 0 10rem 0;
  }

  .ep-header {
    --ep-header-overflow: visible;
  }

  .ep-table-container {
    --ep-table-container-overflow: unset;
    --ep-table-width: 100%;
  }
`;

type LoadingStateStoryProps = {
  loading: boolean;
  surface: EpLoadingSurface | 'none';
  loader: string;
  loaderColor: 'Default' | 'Primary';
  message: string;
};

type LoadingStateDemoProps = LoadingStateStoryProps & {
  onLoadingChange: (loading: boolean) => void;
};

const LoadingStateDemo = ({ loading, surface, loader, loaderColor, message, onLoadingChange }: LoadingStateDemoProps) => {
  const Loader = loaderComponents[loader];
  const [tableData, setTableData] = useState(() => fakeTableData(30));
  // The message of a running refresh; the Message control shows otherwise
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const stopTimer = () => {
    clearTimeout(timer.current);
    timer.current = undefined;
  };

  const showMessages = ([current, ...rest]: string[]) => {
    if (!current) {
      // fake refresh data
      setTableData(fakeTableData(30));
      onLoadingChange(false);
      return;
    }
    setRefreshMessage(current);
    timer.current = setTimeout(() => showMessages(rest), 2000);
  };

  const refresh = (kind: RefreshKind) => {
    stopTimer();
    onLoadingChange(true);
    showMessages(refreshMessages[kind]);
  };

  // The Loading control cuts a refresh short, and shows the Message control's
  // text when it turns loading back on
  useEffect(() => {
    if (!loading) stopTimer();
    else if (!timer.current) setRefreshMessage(null);
  }, [loading]);

  useEffect(() => stopTimer, []);

  return (
    <>
      <style>{pageStyles}</style>
      <EpContainer
        className="ep-container-default ep-container--sticky-header ep-container--framed"
        header={(
          <EpHeader
            left={(
              <div className="ep-split-button">
                <EpButton
                  className="ep-button-var--primary"
                  iconLeft={<Refresh01 />}
                  onClick={() => refresh('refresh')}
                >
                  Refresh
                </EpButton>
                <EpDropdown>
                  <EpDropdownTrigger>
                    {({ props }) => (
                      <EpButton
                        {...props}
                        className="ep-button-var--primary"
                        iconLeft={<ArrowDown01 />}
                        ariaLabel="More refresh options"
                      />
                    )}
                  </EpDropdownTrigger>
                  <EpDropdownContent>
                    {({ close }) => (
                      <EpMenu>
                        {menuItems.map(({ label, kind }) => (
                          <EpMenuItem
                            key={kind}
                            type="item"
                            onSelect={() => {
                              refresh(kind);
                              close();
                            }}
                          >
                            <EpButton className="ep-button--menu-item">{label}</EpButton>
                          </EpMenuItem>
                        ))}
                      </EpMenu>
                    )}
                  </EpDropdownContent>
                </EpDropdown>
              </div>
            )}
          />
        )}
      >
        {/* Same as the fade transition, out-in, in the Vue story */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={loading ? 'loading' : 'table'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
          >
            {loading
              ? (
                <EpLoadingState
                  className={loaderColor === 'Primary' ? 'ep-loading--primary' : ''}
                  message={{ message: refreshMessage ?? message }}
                  surface={surface === 'none' ? undefined : surface}
                  loader={surface === 'none' ? <Loader /> : undefined}
                />
              )
              : (
                <EpTable
                  columns={visibleColumns}
                  data={tableData}
                  stickyHeader
                  bordered
                  striped
                />
              )}
          </motion.div>
        </AnimatePresence>
      </EpContainer>
    </>
  );
};

const meta: Meta<LoadingStateStoryProps & { className?: string }> = {
  title: 'Components/LoadingState',
  component: EpLoadingState as ComponentType<any>,
  decorators: [withCssProps('loading'), paddedBg],
  argTypes: {
    loading: {
      name: 'Loading',
      control: { type: 'boolean' },
    },
    surface: {
      name: 'Surface',
      options: ['none', ...surfaces],
      control: { type: 'select' },
    },
    loader: {
      name: 'Loader',
      options: Object.keys(loaderComponents),
      control: { type: 'radio' },
      if: { arg: 'surface', eq: 'none' },
    },
    loaderColor: {
      name: 'Color',
      options: ['Default', 'Primary'],
      control: { type: 'radio' },
    },
    message: {
      name: 'Message',
      control: { type: 'text' },
    },
    className: {
      table: { disable: true },
    },
    ...cssPropArgTypes('loading'),
  },
};

export default meta;

export const LoadingState: StoryObj<LoadingStateStoryProps> = {
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <LoadingStateDemo
        {...args}
        onLoadingChange={loading => updateArgs({ loading })}
      />
    );
  },
  args: {
    loading: true,
    surface: 'none',
    loader: 'Dots',
    loaderColor: 'Default',
    message: 'Loading data…',
  },
};

export const Surfaces: StoryObj<LoadingStateStoryProps> = {
  render: ({ loaderColor, message }) => (
    <div style={{ display: 'grid', width: '100%', gap: '2rem', gridTemplateColumns: 'repeat(auto-fill, minmax(36rem, 1fr))' }}>
      {surfaces.map(surface => (
        <div key={surface} style={{ position: 'relative', height: '26rem' }}>
          <EpLoadingState
            className={loaderColor === 'Primary' ? 'ep-loading--primary' : ''}
            message={{ message: message || surface }}
            surface={surface}
          />
        </div>
      ))}
    </div>
  ),
  args: {
    loaderColor: 'Primary',
    message: '',
  },
  argTypes: {
    loading: { table: { disable: true } },
    surface: { table: { disable: true } },
    loader: { table: { disable: true } },
  },
};

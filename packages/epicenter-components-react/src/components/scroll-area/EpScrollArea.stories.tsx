import { EpScrollArea } from '@ericpitcock/epicenter-components-react';
import type { EpScrollAreaProps } from '@ericpitcock/epicenter-components-react';
import { faker } from '@faker-js/faker';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';

faker.seed(7);

const paragraphs = Array.from({ length: 24 }, () => faker.lorem.paragraph());

const sections = Array.from({ length: 6 }, (_, i) => ({
  id: `scroll-area-section-${i + 1}`,
  title: `Section ${i + 1}`,
  body: Array.from({ length: 3 }, () => faker.lorem.paragraph()),
}));

const panel: CSSProperties = {
  border: 'var(--border-width--hairline) solid var(--border-color)',
  borderRadius: 'var(--border-radius--large)',
  background: 'var(--interface-surface)',
};

const meta: Meta<EpScrollAreaProps> = {
  title: 'Components/ScrollArea',
  component: EpScrollArea,
  decorators: [
    Story => (
      <div className="decorator decorator--padded decorator--bg ep-level-0">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    label: { control: 'text' },
    focusable: { control: 'boolean' },
    flush: { control: 'boolean' },
    hideScrollbar: { control: 'boolean' },
  },
  args: {
    label: 'Article',
    focusable: true,
    flush: false,
    hideScrollbar: false,
  },
};

export default meta;
type Story = StoryObj<EpScrollAreaProps>;

export const ScrollArea: Story = {
  render: args => (
    <div style={{ ...panel, height: '40rem' }}>
      <EpScrollArea
        {...args}
        style={{ '--ep-scroll-area-content-padding': 'var(--space--6)' } as CSSProperties}
      >
        {paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
        <p><strong>The end.</strong> Scroll on and this line rises to mid-panel.</p>
      </EpScrollArea>
    </div>
  ),
};

export const StickyHeader: Story = {
  args: { label: 'Sections' },
  render: args => (
    <div style={{ ...panel, height: '40rem' }}>
      <EpScrollArea
        {...args}
        style={{ '--ep-scroll-area-scroll-padding-block-start': '5.6rem' } as CSSProperties}
      >
        <nav
          style={{
            position: 'sticky',
            top: 0,
            display: 'flex',
            height: '5.6rem',
            alignItems: 'center',
            gap: 'var(--space--4)',
            paddingInline: 'var(--space--6)',
            borderBottom: 'var(--border-width--hairline) solid var(--border-color)',
            background: 'var(--interface-surface)',
          }}
        >
          {sections.map(section => (
            <a key={section.id} href={`#${section.id}`} target="_self">{section.title}</a>
          ))}
        </nav>
        {sections.map(section => (
          <section
            key={section.id}
            id={section.id}
            style={{ paddingInline: 'var(--space--6)' }}
          >
            <h3>{section.title}</h3>
            {section.body.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
          </section>
        ))}
      </EpScrollArea>
    </div>
  ),
};

export const MaxHeightOnly: Story = {
  render: args => (
    <>
      <div style={panel}>
        <EpScrollArea
          {...args}
          style={{
            '--ep-scroll-area-height': 'auto',
            '--ep-scroll-area-max-height': '30rem',
            '--ep-scroll-area-content-padding': 'var(--space--6)',
          } as CSSProperties}
        >
          {paragraphs.slice(0, 8).map((paragraph, i) => <p key={i}>{paragraph}</p>)}
        </EpScrollArea>
      </div>
      <p style={{ color: 'var(--text-color--subtle)' }}>
        Only max-height is set, so the scroller has no definite height and the
        spacer collapses to 0 instead of guessing.
      </p>
    </>
  ),
};

export const PageHeight: Story = {
  render: args => (
    <EpScrollArea
      {...args}
      style={{
        '--ep-scroll-area-height': 'calc(100vh - var(--space--10))',
        '--ep-scroll-area-spacer-height': '50vh',
      } as CSSProperties}
    >
      {paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
    </EpScrollArea>
  ),
};

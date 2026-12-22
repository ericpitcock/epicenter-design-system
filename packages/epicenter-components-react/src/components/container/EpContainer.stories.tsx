import { EpContainer, EpHeader } from '@ericpitcock/epicenter-components-react';
import { faker } from '@faker-js/faker';
import type { Meta, StoryObj } from '@storybook/react-vite';

faker.seed(7);

const sections = Array.from({ length: 6 }, (_, i) => ({
  id: `container-section-${i + 1}`,
  title: `Section ${i + 1}`,
  body: Array.from({ length: 6 }, () => faker.lorem.paragraph()),
}));

const meta: Meta<typeof EpContainer> = {
  title: 'Components/Container',
  component: EpContainer,
};

export default meta;
type Story = StoryObj<typeof EpContainer>;

export const Container: Story = {
  render: () => (
    <EpContainer>
      <p>Main content area</p>
    </EpContainer>
  ),
};

export const Framed: Story = {
  render: () => (
    <EpContainer
      className="ep-container--sticky-header ep-container--framed"
      header={(
        <EpHeader
          left={sections.map(section => (
            <a key={section.id} href={`#${section.id}`} target="_self">{section.title}</a>
          ))}
        />
      )}
    >
      {sections.map(section => (
        <section key={section.id} id={section.id}>
          <h3>{section.title}</h3>
          {section.body.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
        </section>
      ))}
    </EpContainer>
  ),
};

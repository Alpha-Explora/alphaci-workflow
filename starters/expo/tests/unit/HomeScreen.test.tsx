import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';

import { HomeScreen } from '../../src/features/home/screens/HomeScreen';

jest.mock('@config/appConfig', () => ({
  getAppConfig: jest.fn(() => ({
    appName: 'Template Repo Mobile Single',
    environment: 'development',
    apiBaseUrl: 'https://api.example.com',
  })),
}));

type TestProps = { testID?: string; children?: ReactNode };

function elementsOf(node: ReactNode) {
  return Children.toArray(node).filter((child): child is ReactElement<TestProps> =>
    isValidElement(child),
  );
}

describe('HomeScreen', () => {
  it('renders expected root and text content', () => {
    const element = HomeScreen();

    expect(isValidElement(element)).toBe(true);
    expect(element.props.testID).toBe('home-screen-root');

    const children = elementsOf(element.props.children);
    expect(children).toHaveLength(4);

    const [title, subtitle, badge, smokeMarker] = children;

    expect(title?.props.testID).toBe('home-title');
    expect(title?.props.children).toBe('Template Repo Mobile Single');
    expect(subtitle?.props.children).toBe('Single-root Expo boilerplate (TypeScript-first)');

    const badgeChildren = elementsOf(badge?.props.children);
    expect(badgeChildren).toHaveLength(1);
    expect(badgeChildren[0]?.props.children).toEqual(['Environment: ', 'development']);

    expect(smokeMarker?.props.testID).toBe('maestro-smoke-ready');
    expect(smokeMarker?.props.children).toBe('MAESTRO_SMOKE_READY');
  });
});

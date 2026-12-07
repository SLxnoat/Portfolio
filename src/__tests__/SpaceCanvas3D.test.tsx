import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SpaceCanvas3D } from '../components/SpaceCanvas3D';

vi.mock('three', () => {
  const counts = {
    rendererDispose: 0,
    renderFn: 0,
    geoDispose: 0,
    matDispose: 0,
  };

  class MockWebGLRenderer {
    domElement = document.createElement('canvas');
    setPixelRatio() {}
    setSize() {}
    setClearColor() {}
    render() {
      counts.renderFn += 1;
    }
    dispose() {
      counts.rendererDispose += 1;
    }
  }
  class MockScene {
    add() {}
  }
  class MockPerspectiveCamera {
    aspect = 1;
    position = { x: 0, y: 0, z: 5 };
    updateProjectionMatrix() {}
  }
  class MockBufferGeometry {
    setAttribute() {}
    dispose() {
      counts.geoDispose += 1;
    }
  }
  class MockTorusGeometry {
    dispose() {
      counts.geoDispose += 1;
    }
  }
  class MockMaterial {
    dispose() {
      counts.matDispose += 1;
    }
  }
  class MockPoints {
    rotation = { x: 0, y: 0, z: 0 };
  }
  class MockMesh {
    rotation = { x: 0, y: 0, z: 0 };
  }
  class MockGroup {
    position = { set() {} };
    add() {}
  }
  class MockColor {
    r = 1;
    g = 1;
    b = 1;
  }
  class MockBufferAttribute {}

  return {
    WebGLRenderer: MockWebGLRenderer,
    Scene: MockScene,
    PerspectiveCamera: MockPerspectiveCamera,
    BufferGeometry: MockBufferGeometry,
    BufferAttribute: MockBufferAttribute,
    TorusGeometry: MockTorusGeometry,
    PointsMaterial: MockMaterial,
    MeshBasicMaterial: MockMaterial,
    Points: MockPoints,
    Mesh: MockMesh,
    Group: MockGroup,
    Color: MockColor,
    __counts: counts,
  };
});

describe('SpaceCanvas3D', () => {
  it('mounts WebGL canvas and disposes renderer, geometries, and materials on unmount', async () => {
    const THREE = await import('three');
    const counts = (THREE as unknown as {
      __counts: {
        rendererDispose: number;
        renderFn: number;
        geoDispose: number;
        matDispose: number;
      };
    }).__counts;

    const { container, unmount } = render(<SpaceCanvas3D />);
    expect(container.querySelector('canvas')).toBeInTheDocument();
    expect(counts.renderFn).toBeGreaterThan(0);

    unmount();

    expect(counts.rendererDispose).toBe(1);
    expect(counts.geoDispose).toBeGreaterThan(0);
    expect(counts.matDispose).toBeGreaterThan(0);
  });
});

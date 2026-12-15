import { expect, it, vi } from 'vitest';
import { eventBus } from './eventBus';

it('доставляет данные подписчикам и поддерживает отписку', () => {
  const h = vi.fn(); const off = eventBus.on('data:failed', h);
  eventBus.emit('data:failed', { source: 'a', message: 'x' });
  off(); eventBus.emit('data:failed', { source: 'b', message: 'y' });
  expect(h).toHaveBeenCalledTimes(1);
});

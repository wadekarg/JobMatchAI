// Service-worker entry. For now it only loads the legacy worker, whose
// listeners register synchronously at its top level (AGENTS §5.2). New
// background code moves in here piece by piece as legacy files shrink.
import '../../background.js';

export default defineBackground({
  type: 'module',
  main() {},
});

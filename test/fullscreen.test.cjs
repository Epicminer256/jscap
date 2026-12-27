const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

test('F and double-click toggle the same fullscreen state', () => {
	const document = {
		body: { addEventListener() {} },
		fullscreenElement: null,
		documentElement: { requestFullscreen() { document.fullscreenElement = this; } },
		exitFullscreen() { this.fullscreenElement = null; }
	};
	const window = {};
	const context = vm.createContext({ document, window });
	for (const file of ['mouseshortcuts.js', 'sidebar.js']) {
		vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
	}
	window.mShortcuts = vm.runInContext('new mouseShortcuts()', context);
	const onkey = vm.runInContext('capturecard2VideoSidebar.prototype.onkey', context);
	onkey({ key: 'f' });
	assert.equal(document.fullscreenElement, document.documentElement);
	onkey({ key: 'f', repeat: true });
	assert.equal(document.fullscreenElement, document.documentElement);
	onkey({ key: 'f' });
	assert.equal(document.fullscreenElement, null);

	window.mShortcuts.clicks = 2;
	window.mShortcuts.handleClickCount();
	assert.equal(document.fullscreenElement, document.documentElement);
	onkey({ key: 'f' });
	assert.equal(document.fullscreenElement, null);
});

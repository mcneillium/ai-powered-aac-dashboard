test('a demo build refuses non-loopback origins before SDK initialisation', () => {
  const old = process.env.REACT_APP_FIREBASE_PROJECT_ID;
  const init = jest.fn();
  try {
    process.env.REACT_APP_FIREBASE_PROJECT_ID = 'demo-voice-rules';
    jest.doMock('firebase/app', () => ({ initializeApp: init }));
    jest.doMock('firebase/auth', () => ({}));
    jest.doMock('firebase/database', () => ({}));
    expect(() => jest.isolateModules(() => require('./firebaseConfig'))).toThrow('loopback');
    expect(init).not.toHaveBeenCalled();
  } finally {
    if (old === undefined) delete process.env.REACT_APP_FIREBASE_PROJECT_ID;
    else process.env.REACT_APP_FIREBASE_PROJECT_ID = old;
  }
});

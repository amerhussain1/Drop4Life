module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // Fire-and-forget async handlers are intentional in React Native event callbacks.
    'no-void': 'off',
  },
};

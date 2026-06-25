module.exports = function (api) {
  api.cache(true);

  return {
    presets: ["babel-preset-expo"],
    plugins: [
      "react-native-reanimated/plugin",
      [
        "module-resolver",
        {
          root: ["."],
          alias: {
            "react-native-device-info": "./react-native-device-info.js",
          },
        },
      ],
    ],
    presets: ["babel-preset-expo"],
  };
};

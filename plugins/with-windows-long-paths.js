const { createRunOncePlugin, withProjectBuildGradle } = require('expo/config-plugins');

/** Older CMake releases come with a Ninja that fails on Windows paths over 260 characters. */
const CMAKE_VERSION = '4.1.2';
/** CMake 4 refuses modules that ask for anything older, such as Skia. */
const OLDEST_CMAKE_POLICY = '3.5';
const MARKER = '// Kingdom Guardians: long native build paths on Windows';

const GRADLE_BLOCK = `
${MARKER}
if (org.gradle.internal.os.OperatingSystem.current().isWindows()) {
  subprojects { module ->
    ['com.android.application', 'com.android.library'].each { pluginId ->
      module.plugins.withId(pluginId) {
        module.android.externalNativeBuild.cmake.version = '${CMAKE_VERSION}'
        module.android.defaultConfig.externalNativeBuild.cmake.arguments(
          '-DCMAKE_POLICY_VERSION_MINIMUM=${OLDEST_CMAKE_POLICY}'
        )
      }
    }
  }
}
`;

/** The block must come before the root project plugins, which start configuring the modules. */
function addLongPathSupport(contents) {
  if (contents.includes(MARKER)) return contents;
  const anchor = 'apply plugin: "expo-root-project"';
  if (!contents.includes(anchor)) {
    throw new Error('with-windows-long-paths: android/build.gradle has an unexpected layout.');
  }
  return contents.replace(anchor, `${GRADLE_BLOCK.trim()}\n\n${anchor}`);
}

const withWindowsLongPaths = (config) =>
  withProjectBuildGradle(config, (gradle) => {
    gradle.modResults.contents = addLongPathSupport(gradle.modResults.contents);
    return gradle;
  });

module.exports = createRunOncePlugin(withWindowsLongPaths, 'with-windows-long-paths', '1.0.0');

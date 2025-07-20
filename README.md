# Shagf Customer Customer App

<img src="assets/icon.png" alt="logo" width="200">

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [Configuration](#configuration)
- [Publishing](#publishing)
- [Code Style and Linting](#code-style-and-linting)
- [Changelog](#changelog)

## Installation

1. Clone the repository.
2. Navigate to the project directory.
3. Install dependencies: `npm install`
4. Navigate back: `cd ..`
5. Configure the project (see [Configuration](#configuration) section).

## Usage

1. Open a terminal and run `npm start`
2. For android and IOS, use EXPO app from respective stores


## Configuration

Using expo


## Publishing

To generate release builds for this app follow these steps

1. Set the project environment (see [Configuration](#configuration) section).<br />
2. Change versionCode and versionName in `app.json` file if needed.
3. To build android and ios, refer this document https://docs.expo.dev/build/setup/


## Changelog

For Android: 
eas build -p android --profile preview
eas build -p ios --auto-submit
For ios 
eas build -p ios --profile preview
<!-- 1f9dcad1-cc1a-4e02-a5fc-e4faadcba91f -->

## fixing libs : 
npx -y expo-doctor 
npx expo install 
eas build:configure
eas build -p ios --profile production --auto-submit
eas submit --platform ios

# for uploading
eas build -p ios --profile production --auto-submit
eas build -p android --profile production

import type { ReactElement } from 'react';
import JsonTool from '../components/JsonTool';
import { TextTool, JwtTool, UuidTool, TimestampTool, RegexTool } from './Tools';
import { PowerFxReference, PowerFxChecker } from './PowerFx';
import { SvgToFx } from './SvgToFx';
import { ColorPicker, ColorConvert } from './ColorTool';
import { HexConverter } from './HexConverter';
import { NinjaPaneInstall } from './NinjaPane';
import { b64encode, b64decode, urlEncode, urlDecode, sha256 } from './codecs';
export const ui: Record<string, () => ReactElement> = {
  'json-formatter': () => <JsonTool mode="format" />,
  'color-picker': () => <ColorPicker />,
  'hex-to-rgb': () => <ColorConvert lead="hex" />,
  'rgb-to-hex': () => <ColorConvert lead="rgb" />,
  'hex-converter': () => <HexConverter />,
  'power-fx-cheat-sheet': () => <PowerFxReference />,
  'svg-to-power-fx': () => <SvgToFx />,
  'power-fx-formula-checker': () => <PowerFxChecker />,
  'json-validator': () => <JsonTool mode="validate" />,
  'json-minifier': () => <JsonTool mode="minify" />,
  'base64-encoder': () => <TextTool inLabel="Text to encode" action="Encode to Base64" run={b64encode} />,
  'base64-decoder': () => <TextTool inLabel="Base64 to decode" action="Decode Base64" run={b64decode} />,
  'url-encoder': () => <TextTool inLabel="Text to encode" action="Encode URL" run={urlEncode} />,
  'url-decoder': () => <TextTool inLabel="Encoded text" action="Decode URL" run={urlDecode} />,
  'sha256-generator': () => <TextTool inLabel="Text to hash" action="Generate SHA-256" run={sha256} />,
  'jwt-decoder': () => <JwtTool />,
  'uuid-generator': () => <UuidTool />,
  'unix-timestamp-converter': () => <TimestampTool />,
  'regex-tester': () => <RegexTool />,
  'dynamics-365-ninja-pane': () => <NinjaPaneInstall />,
};

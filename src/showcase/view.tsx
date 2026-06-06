import React from 'react';

import { FlexView } from '@src/components/flex-view'

import Canvas from './fireflies/engine'

const _cls = () => (
  <FlexView
    row
    style={{
      backgroundSize: 'cover',
      overflow: 'hidden',
    }}
  >
    <div style={{position: 'absolute', zIndex: 10, bottom: 10, left: 10}}><a href="https://github.com/akejolin">Akejolin</a></div>
    <div style={{position: 'absolute', zIndex: 10, bottom: 10, right: 10}}><a href="https://github.com/akejolin/about-me">About me</a></div>
    <div style={{position: 'absolute', zIndex: 10, top: 16, right: 16}}>
      <a href="https://github.com/akejolin/canvas-screen-saver">
        <img src={`${import.meta.env.BASE_URL}images/gh.svg`} style={{ width: 20, opacity: .3}} />
      </a>
    </div>
    <Canvas/>
  </FlexView>
)

export default _cls

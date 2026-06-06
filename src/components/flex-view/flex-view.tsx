import React from 'react'
import PropTypes from 'prop-types'
import './styles.scss'

export interface FlexViewProps extends React.HTMLAttributes<HTMLElement> {
  row?: boolean
  tagName?: keyof JSX.IntrinsicElements
}

const FlexView = (props: FlexViewProps) => {
  const styles = {
    default: props.row ? { flexDirection: 'row' } : {},
  }

  let outputStyles: React.CSSProperties = {
    ...styles.default,
    ...props.style,
  }

  if (outputStyles.width === '100%') {
    outputStyles = {
      ...outputStyles,
      ...{
        paddingLeft: 0,
        paddingRight: 0,
        marginLeft: 0,
        marginRight: 0,
      },
    }
  }

  if (outputStyles.height === '100%') {
    outputStyles = {
      ...outputStyles,
      ...{
        paddingTop: 0,
        paddingBottom: 0,
        marginTop: 0,
        marginBottom: 0,
      },
    }
  }

  const TagName = props.tagName || 'div'
  const setProps = { ...props } as any

  setProps.style = outputStyles
  setProps.className = `flex-view${props.className ? ' ' + props.className : ''}`
  delete setProps.row
  delete setProps.tagName

  return (
    <TagName {...setProps}>
      {props.children}
    </TagName>
  )
}

FlexView.defaultProps = {
  style: {},
  row: false,
  tagName: 'div',
}

export default FlexView;

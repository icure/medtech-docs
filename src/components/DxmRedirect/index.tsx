import React from 'react'
import { Redirect } from '@docusaurus/router'

// Rendered at /dxm, which has no page of its own: sends visitors to the first page of the Cardinal DXM docs.
export default function DxmRedirect() {
  return <Redirect to="/dxm/introduction" />
}

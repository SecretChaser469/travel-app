import Document, { Html, Head, Main, NextScript } from 'next/document'
import React from 'react'

class MyDocument extends Document {
  render(){
    const setInitialTheme = `(function(){try{var t=localStorage.getItem('theme_preference');if(t){if(t==='dark')document.documentElement.classList.add('dark');else document.documentElement.classList.remove('dark');}else{var m=window.matchMedia('(prefers-color-scheme: dark)'); if(m.matches) document.documentElement.classList.add('dark');}var a=localStorage.getItem('accent_preference');if(a)document.documentElement.style.setProperty('--accent',a);}catch(e){} })()`
    return (
      <Html>
        <Head />
        <body>
          <script dangerouslySetInnerHTML={{ __html: setInitialTheme }} />
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}

export default MyDocument

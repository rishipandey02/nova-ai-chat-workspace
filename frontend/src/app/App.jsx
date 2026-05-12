import React from 'react'
import {RouterProvider} from "react-router"
import {Provider} from 'react-redux'
import { store } from './app.store'
import {router} from "./app.routes"
import './App.css'


const App = () => {
  return (
   <Provider store={store}>
<RouterProvider router={router}/>
   </Provider>
  )
}

export default App
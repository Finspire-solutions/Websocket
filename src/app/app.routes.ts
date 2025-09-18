import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Component } from '@angular/core';
import { Register } from './pages/register/register';
import { BookingComponent } from './pages/booking/booking';

export const routes: Routes = [
   { 
    path:'login',
    component:Login
},
   { 
    path:'register',
    component:Register
},
   { 
    path:'booking',
    component:BookingComponent
}
];

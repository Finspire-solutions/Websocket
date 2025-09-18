import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthendicationRequest } from '../../services/models/authendication-request';
import { AuthenticationService } from '../../services/services';
import { Token } from '../../services/token/token';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  constructor(
    private router: Router,
    private authService: AuthenticationService,
    private __token:Token
  ) { }

  authRequest: AuthendicationRequest = { email: '', password: '' };
  errorMsg: Array<string> = [];


  login() {
    this.errorMsg = [];
    this.authService.authendicate({
      body: this.authRequest
    }).subscribe({
      next: (res) => {
        //set token
        this.__token.token = res.token as string;
        this.router.navigate(['/login']);
      }, error: (err) => {
        console.log('Errors:', this.errorMsg);
        console.log('err.error.validationError:',err.error.validationError);
        if (err.error.validationError) {
          this.errorMsg = err.error.validationError;
        } else {
          this.errorMsg.push(err.error.error);
        }
      }
    })
  }
}

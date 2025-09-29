import { NextFunction, Request, Response } from 'express';
import { inject, injectable } from 'inversify';
import TYPES from '../../dependencyManager/types';
import PublicAuthService from '../services/publicAuthService';
import { loginResultInControllerDto } from '../dto/publicAuth.dto'

@injectable()
export default class PublicAuthController {
  constructor(
    @inject(TYPES.PublicAuthService)
    private readonly publicAuthService: PublicAuthService,
  ) {}

  async authenticate(req: Request, res: Response, next: NextFunction) {
    return this.publicAuthService.authenticate(req, res, next);
  }

  async callbackAuthenticate(req: Request, res: Response, next: NextFunction) {
    return this.publicAuthService.callbackAuthenticate(req, res, next);
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {      
      const loginResult: loginResultInControllerDto = await this.publicAuthService.login(req);
      res.status(loginResult.status).json(loginResult);
    } catch (error) {
      next(error);
    }
  }
}

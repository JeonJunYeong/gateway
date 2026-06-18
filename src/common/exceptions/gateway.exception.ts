import { HttpException, HttpStatus } from '@nestjs/common';

export class GatewayException extends HttpException {
  constructor(message: string, status: HttpStatus = HttpStatus.BAD_REQUEST) {
    super({ message, statusCode: status }, status);
  }
}

export class SignatureValidationException extends HttpException {
  constructor(source: string) {
    super(
      { message: `Invalid signature from ${source}`, statusCode: HttpStatus.UNAUTHORIZED },
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class InvalidPayloadException extends HttpException {
  constructor(detail?: string) {
    const message = detail ? `Invalid payload: ${detail}` : 'Invalid payload';
    super({ message, statusCode: HttpStatus.BAD_REQUEST }, HttpStatus.BAD_REQUEST);
  }
}

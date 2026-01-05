import {
	CallHandler,
	ExecutionContext,
	Injectable,
	NestInterceptor,
  } from '@nestjs/common';
  import { map, Observable } from 'rxjs';
  
  @Injectable()
  export class ResponseInterceptor implements NestInterceptor {
	intercept(
	  context: ExecutionContext,
	  next: CallHandler,
	): Observable<any> {
	  return next.handle().pipe(
		map((result) => {
		  if (
			result &&
			typeof result === 'object' &&
			'result' in result
		  ) {
			return result;
		  }
  
		  return {
			result,
		  };
		}),
	  );
	}
  }
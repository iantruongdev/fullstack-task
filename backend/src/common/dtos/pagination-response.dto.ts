export class PaginationMetaDto {
	total: number;
	page: number;
	limit: number;
	totalPages: number;
  }
  
  export class PaginatedResponseDto<T> {
	result: T[];
	meta: PaginationMetaDto;
  
	constructor(
	  result: T[],
	  page: number,
	  limit: number,
	  total: number,
	) {
	  this.result = result;
	  this.meta = {
		total,
		page,
		limit,
		totalPages: Math.ceil(total / limit),
	  };
	}
  }
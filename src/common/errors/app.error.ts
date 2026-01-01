class AppError extends Error {
  public statusCode: number;
  public details?: Record<string, unknown>;
  public timestamp: Date;
  constructor(
    message: string,
    statusCode: number = 500,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details ?? {};
    this.timestamp = new Date();
  }
}

export default AppError;

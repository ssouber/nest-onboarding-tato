import { Injectable } from '@nestjs/common';
import { IJob } from '../interfaces/job.interface';
import { IQueueDriver } from '../interfaces/queue-driver.interface';

@Injectable()
export abstract class BaseJob<T = any> implements IJob<T> {
  abstract readonly jobName: string;
  abstract readonly queueName: string;

  protected static instance: BaseJob<any>;
  protected static queueDriver: IQueueDriver;

  constructor(protected readonly queueDriver: IQueueDriver) {
    const constructor = this.constructor as typeof BaseJob;
    constructor.instance = this;
    constructor.queueDriver = queueDriver;
  }

  /**
   * @param data - The job payload
   */
  async dispatch(data: T): Promise<void> {
    await this.queueDriver.dispatch(this.queueName, this.jobName, data);
  }

  /**
   * @param data - The job payload
   */
  static async dispatch<T = any>(data: T): Promise<void> {
    if (!this.queueDriver || !this.instance) {
      throw new Error(
        `Queue driver not initialized for ${this.name}. Ensure the job is registered as a provider.`,
      );
    }

    await this.queueDriver.dispatch(
      this.instance.queueName,
      this.instance.jobName,
      data,
    );
  }

  /**
   * @param data - The job payload
   */
  abstract handle(data: T): Promise<void>;
}

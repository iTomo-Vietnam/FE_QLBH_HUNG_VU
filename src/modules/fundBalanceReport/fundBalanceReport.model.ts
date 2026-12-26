import { Entity } from "@/shared/base/entity";
import { ApiRequestQuery } from "@/shared/interfaces/api";

export interface FundBalanceReportQuery extends ApiRequestQuery {
  fundId?: string;
  storeIds?: string[];
}

export interface FundBalanceReport extends Entity {
  code: string;
  name: string;
  openingAmount: number;
  inAmount: number;
  outAmount: number;
  closingAmount: number;
}

export interface FundMovement extends Entity {
  occurredAt: string;
  refType: string;
  refCode?: string;
  inAmount: number;
  outAmount: number;
  closingAmount: number;
}

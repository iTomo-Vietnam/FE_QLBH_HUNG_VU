import { IncomeExpense, PaymentPartyType } from "./incomeExpense.model";

export const getPayerInfo = (
  data: IncomeExpense,
):
  | {
      name?: string;
      code?: string;
    }
  | undefined => {
  if (
    data.paymentPartyType === PaymentPartyType.CUSTOMER ||
    data.paymentPartyType === PaymentPartyType.SUPPLIER
  ) {
    return {
      name: data.partner?.name || data.partnerSnapshot?.name,
      code: data.partner?.code || data.partnerSnapshot?.code,
    };
  }

  if (data.paymentPartyType === PaymentPartyType.EMPLOYEE) {
    return {
      name: data.paymentEmployee?.name,
      code: data.paymentEmployee?.code,
    };
  }

  return {
    name: data.payerName || undefined,
    code: undefined,
  };
};

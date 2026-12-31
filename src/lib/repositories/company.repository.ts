import companyData from '@/mocks/data/company.json';
import faqsData from '@/mocks/data/faqs.json';
import type { CompanyInfo, TrekFaq } from '@/types/domain';

export function getCompanyInfo(): CompanyInfo {
  return companyData as CompanyInfo;
}

export function getGeneralFaqs(): TrekFaq[] {
  return faqsData as TrekFaq[];
}

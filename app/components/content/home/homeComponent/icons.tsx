import React from "react";

type IconProps = React.SVGProps<SVGSVGElement>;

export function PersonalLoanIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 25" fill="none" {...props}>
      <path
        d="M5 21.6877C4.45 21.6877 3.97917 21.4919 3.5875 21.1002C3.19583 20.7085 3 20.2377 3 19.6877V5.68771C3 5.13771 3.19583 4.66688 3.5875 4.27521C3.97917 3.88355 4.45 3.68771 5 3.68771H11V21.6877H5ZM13 21.6877V12.6877H21V19.6877C21 20.2377 20.8042 20.7085 20.4125 21.1002C20.0208 21.4919 19.55 21.6877 19 21.6877H13ZM13 10.6877V3.68771H19C19.55 3.68771 20.0208 3.88355 20.4125 4.27521C20.8042 4.66688 21 5.13771 21 5.68771V10.6877H13Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function LoansIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M3 10L12 3L21 10V20C21 20.55 20.55 21 20 21H14V14H10V21H4C3.45 21 3 20.55 3 20V10Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function InvestmentsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M4 19H20V21H4V19ZM6 17V10H10V17H6ZM12 17V3H16V17H12ZM18 17V7H22V17H18Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function InsuranceIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M12 2L4 5V11C4 16.55 7.84 21.74 12 23C16.16 21.74 20 16.55 20 11V5L12 2Z"
        fill="currentColor"
      />
    </svg>
  );
}
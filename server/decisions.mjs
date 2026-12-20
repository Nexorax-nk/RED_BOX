export function decisionFor(goal,paths){
 if(!/\b(add|build|implement|integrate|enable|set up|create)\b/i.test(goal))return;
 const context=goal+' '+paths.join(' ');
 if(/\b(payments?|checkout|payment gateway)\b/i.test(goal)&&!/(stripe|razorpay|paypal|braintree|paytm|adyen|cashfree|payment[s]?\/|checkout\/)/i.test(context))
  return {question:'Which payment provider should I use in test mode?',choices:['Razorpay','Stripe'],kind:'payment'};
 const authRequest=/\b(auth|authentication|sign[ -]?in|log[ -]?in|sign[ -]?up)\b/i.test(goal);
 const provider=/\b(google|github oauth|passwords?|email|supabase|firebase|cognito|clerk|auth0|next[ -]?auth|oauth2?|magic link|passkeys?|sso|jwt|session|tokens?|otp|phone|username|custom|existing (auth|provider))\b/i.test(goal);
 if(authRequest&&!provider)
  return {question:'How should users sign in?',choices:['Google OAuth','Email and password','Both'],kind:'auth'};
}

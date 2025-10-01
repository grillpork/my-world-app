'use client'
import { MiniKit, VerifyCommandInput, VerificationLevel, ISuccessResult, PayCommandInput, Tokens, tokenToDecimals } from '@worldcoin/minikit-js'
import React, { useEffect } from 'react';


const page = () => {
  const [isVerified, setIsVerified] = React.useState(false);
  const [isPaid, setIsPaid] = React.useState(false);
  useEffect(() => {
    fetch('/api/product').then(res => res.json()).then(data => console.log(data));
  }, []);

  const verifyPayload: VerifyCommandInput = {
    action: 'pay', // This is your action ID from the Developer Portal
    verification_level: VerificationLevel.Orb, // Orb | Device
  }

  const sendPayment = async () => {


    const payload: PayCommandInput = {
      reference: "temp-id",
      to: '0xaFf42E16e8181C92ac00101DF1ca63929aCf2fbf', // Test address
      tokens: [
        // {
        //   symbol: Tokens.WLD,
        //   token_amount: tokenToDecimals(1, Tokens.WLD).toString(),
        // },
        {
          symbol: Tokens.USDC,
          token_amount: tokenToDecimals(0.3, Tokens.USDC).toString(),
        },
      ],
      description: 'Pay for product', // This will show up in the World App
    }



    const { finalPayload } = await MiniKit.commandsAsync.pay(payload)

    if (finalPayload.status == 'success') {
      console.log('Payment Success')

      setIsPaid(true);
    }
  }
  const handleVerify = async () => {
    if (!MiniKit.isInstalled()) {
      return
    }
    // World App will open a drawer prompting the user to confirm the operation, promise is resolved once user confirms or cancels
    const { finalPayload } = await MiniKit.commandsAsync.verify(verifyPayload)
    if (finalPayload.status === 'error') {
      return console.log('Error payload', finalPayload)
    }

    // Verify the proof in the backend
    const verifyResponse = await fetch('/api/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        payload: finalPayload as ISuccessResult, // Parses only the fields we need to verify
        action: 'pay',
      }),
    })

    // TODO: Handle Success!
    const verifyResponseJson = await verifyResponse.json()
    if (verifyResponseJson.status === 200) {
      console.log('Verification success!')
      setIsVerified(true);
    }
  }
  return (
    <div>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!isVerified) {
          handleVerify();
          return;
        }
        if (!isPaid) {
          sendPayment();
          return;
        }
        handleSubmit(e); // Fixed: use the defined function
      }}>
        {/* Add your form content here */}
        <button type="submit" className='bg-blue-500 text-white px-4 py-2 rounded mx-auto block mt-4 w-fit-content'>
          {!isVerified ? 'Verify' : !isPaid ? 'Pay' : 'Complete'}
        </button>
      </form>
    </div>
  )
}

export default page
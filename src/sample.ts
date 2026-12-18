/** Two made-up logs of an online shop: an ordinary hour, and an hour in which the payment service slows down. */
export function sample(broken: boolean): string {
  let seed = broken ? 7 : 3
  const random = () => ((seed = (seed * 48271) % 2147483647) / 2147483647), pick = <T,>(a: T[]) => a[Math.floor(random() * a.length)]!, int = (a: number, b: number) => a + Math.floor(random() * (b - a))
  const start = Date.UTC(2026, 11, broken ? 18 : 17, 8), lines: string[] = [], hex = () => Math.floor(random() * 2 ** 32).toString(16).padStart(8, '0') + 'a1'
  const count = broken ? 1500 : 1400
  for (let i = 0; i < count; i++) {
    const part = i / count, bad = broken && part > 0.45, at = new Date(start + part * 3600e3 + int(0, 900)).toISOString().replace('T', ' ').replace('Z', ''), r = random()
    const ip = `10.0.${int(0, 4)}.${int(2, 250)}`, order = int(40000, 99999)
    const say = (level: string, where: string, text: string) => lines.push(`${at} ${level.padEnd(5)} [${where}] ${text}`)
    if (bad && r < 0.1) { say('ERROR', 'payment', `Charge for order ${order} failed after ${int(3, 5)} attempts: upstream timed out`); lines.push(`    at PaymentClient.charge (payment.ts:${int(80, 99)}:11)`, '    at async Checkout.submit (checkout.ts:41:7)') }
    else if (bad && r < 0.18) say('WARN', 'payment', `Circuit to bank-gateway opened, ${int(5, 40)} requests waiting`)
    else if (r < (bad ? 0.28 : 0.02)) say('WARN', 'http', `Slow request POST /api/checkout/${order} took ${int(2100, 9800)} ms`)
    else if (r < 0.55) say('INFO', 'http', `${pick(['GET', 'POST'])} /api/${pick(['products', 'cart', 'orders'])}/${int(1, 9000)} ${pick([200, 200, 200, 304])} ${int(4, 180)} ms from ${ip}`)
    else if (r < 0.7) say('INFO', 'cart', `Added item ${int(100, 999)} to cart ${hex()}`)
    else if (r < 0.8) say('INFO', 'auth', `User ${int(1000, 9999)} signed in from ${ip}`)
    else if (r < 0.88 && !bad) say('INFO', 'payment', `Order ${order} paid, ${int(80, 4000)}000 VND by ${pick(['card', 'wallet'])}`)
    else if (r < 0.93) say('INFO', 'stock', `Reserved ${int(1, 5)} of item ${int(100, 999)} in warehouse ${pick(['HCM', 'HN'])}`)
    else if (r < 0.95) say('WARN', 'auth', `Wrong password for user ${int(1000, 9999)} from ${ip}`)
    else say('INFO', 'jobs', `Job sync-prices finished in ${int(200, 900)} ms, ${int(10, 90)} rows`)
  }
  return lines.join('\n')
}

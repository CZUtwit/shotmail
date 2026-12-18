export type MxResult = {
    status: 'ok' | 'missing' | 'nullMx' | 'nxdomain' | 'unknown';
    hosts: string[];
};

export type DomainCheck = MxResult & {
    domain: string;
    checkedAt: number;
    failures: number;
    unhealthy: boolean;
};

const unknown = (): MxResult => ({ status: 'unknown', hosts: [] });

type DnsAnswer = {
    Status?: number;
    TC?: boolean;
    Answer?: { type: number; data: string }[];
};

// Only definitive DNS responses can change availability. A resolver outage is
// not evidence that the recipient's domain has disappeared.
export function parseMx(answer: DnsAnswer): MxResult {
    if (answer?.TC) return unknown();
    if (answer?.Status === 3) return { status: 'nxdomain', hosts: [] };
    if (answer?.Status !== 0 || (answer.Answer !== undefined && !Array.isArray(answer.Answer))) {
        return unknown();
    }
    if (answer.Answer?.some(record => !Number.isInteger(record?.type) || typeof record?.data !== 'string')) {
        return unknown();
    }
    const records = (answer.Answer ?? []).filter(record => record.type === 15);
    if (!records.length) return { status: 'missing', hosts: [] };
    const hosts = new Set<string>();
    for (const { data } of records) {
        const match = typeof data === 'string' && /^(\d{1,5})\s+(\S+)$/.exec(data.trim());
        if (!match || Number(match[1]) > 65535) return unknown();
        if (match[2] === '.') {
            if (records.length !== 1 || Number(match[1]) !== 0) return unknown();
            return { status: 'nullMx', hosts: [] };
        }
        const host = match[2].replace(/\.$/, '').toLowerCase();
        if (host.length > 253 || !host.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
            return unknown();
        }
        hosts.add(host);
    }
    return { status: 'ok', hosts: [...hosts].slice(0, 10) };
}

export async function lookupMx(domain: string): Promise<MxResult> {
    const url = new URL('https://cloudflare-dns.com/dns-query');
    url.searchParams.set('name', domain);
    url.searchParams.set('type', 'MX');
    try {
        const response = await fetch(url, {
            headers: { Accept: 'application/dns-json' },
            redirect: 'error',
            signal: AbortSignal.timeout(4000),
        });
        return response.ok ? parseMx(await response.json<DnsAnswer>()) : unknown();
    } catch {
        return unknown();
    }
}

export function nextCheck(domain: string, result: MxResult, previous?: DomainCheck): DomainCheck {
    const failures = result.status === 'ok' || result.status === 'unknown'
        ? 0 : (previous?.failures ?? 0) + 1;
    const unhealthy = result.status !== 'ok' && (failures >= 2 || !!previous?.unhealthy);
    return { domain, ...result, checkedAt: Date.now(), failures, unhealthy };
}

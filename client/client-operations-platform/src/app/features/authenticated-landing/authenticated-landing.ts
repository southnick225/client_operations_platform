import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { demoAccounts, demoReferenceTime, demoTimeZone } from '../../demo-data/accounts';
import { demoClients } from '../../demo-data/clients';
import {
  demoEmptyRequests,
  demoRequests,
  demoRequestStatusLabels,
  demoVisits,
} from '../../demo-data/requests';
import type { DemoRequest } from '../../demo-data/requests';

const date = new Intl.DateTimeFormat('en-US', {
  timeZone: demoTimeZone,
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
const day = new Intl.DateTimeFormat('en-US', {
  timeZone: demoTimeZone,
  month: 'short',
  day: 'numeric',
  weekday: 'long',
});
const time = new Intl.DateTimeFormat('en-US', {
  timeZone: demoTimeZone,
  hour: 'numeric',
  minute: '2-digit',
});
const today = date.format(new Date(demoReferenceTime));
const scheduled = demoVisits
  .filter((visit) => visit.status === 'SCHEDULED')
  .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
const clients = new Map(demoClients.map((client) => [client.id, client]));
const requests = new Map(demoRequests.map((request) => [request.id, request]));
const accounts = new Map(demoAccounts.map((account) => [account.id, account]));

function visitRow(visit: (typeof demoVisits)[number]) {
  const start = new Date(visit.startsAt);
  const request = requests.get(visit.requestId);
  return {
    id: visit.id,
    day: date.format(start),
    heading: (date.format(start) === today ? 'Today · ' : 'Tomorrow · ') + day.format(start),
    time: time.format(start),
    end: time.format(new Date(visit.endsAt)),
    issue: request?.title,
    client: request && clients.get(request.clientId),
    technician: accounts.get(visit.technicianAccountId)?.name,
    inProgress:
      start.getTime() <= Date.parse(demoReferenceTime) &&
      Date.parse(demoReferenceTime) < Date.parse(visit.endsAt),
  };
}

function requestRow(request: DemoRequest) {
  const upcoming = scheduled.find((visit) => visit.requestId === request.id);
  const completed = demoVisits
    .filter((visit) => visit.requestId === request.id && visit.status === 'COMPLETED')
    .sort((a, b) => b.startsAt.localeCompare(a.startsAt))[0];
  return {
    ...request,
    client: clients.get(request.clientId)?.name,
    submitted: date.format(new Date(request.submittedAt)),
    label: demoRequestStatusLabels[request.status],
    appointment: upcoming
      ? day.format(new Date(upcoming.startsAt)) + ' · ' + time.format(new Date(upcoming.startsAt))
      : completed
        ? 'Visited ' + date.format(new Date(completed.startsAt))
        : request.status === 'NEW'
          ? 'Pending assignment'
          : '—',
    action:
      request.status === 'NEW'
        ? 'Assign technician'
        : request.status === 'WORK_COMPLETE'
          ? 'Review & close'
          : 'View details',
  };
}

@Component({
  selector: 'app-authenticated-landing',
  templateUrl: './authenticated-landing.html',
  styleUrl: './authenticated-landing.css',
})
export class AuthenticatedLanding {
  private readonly route = inject(ActivatedRoute);
  private readonly query = toSignal(this.route.queryParamMap);
  protected readonly account = accounts.get(this.route.snapshot.data['accountId']);
  protected readonly role = this.account?.role;
  protected readonly todayVisits = scheduled.map(visitRow).filter((visit) => visit.day === today);
  protected readonly activeRequests = demoRequests
    .filter((request) => request.status !== 'CLOSED' && request.status !== 'CANCELLED')
    .map(requestRow);
  protected readonly summary = [
    {
      label: 'New requests',
      count: demoRequests.filter((request) => request.status === 'NEW').length,
      note: 'Waiting for technician assignment',
    },
    { label: 'Upcoming visits', count: this.todayVisits.length, note: 'Scheduled today, Dec 16' },
    {
      label: 'Awaiting review',
      count: demoRequests.filter((request) => request.status === 'WORK_COMPLETE').length,
      note: 'Ready to review and close',
    },
  ];
  protected readonly myRequests = computed(() => {
    const source = this.query()?.get('empty') === '1' ? demoEmptyRequests : demoRequests;
    return source
      .filter((request) => request.clientId === this.account?.clientId)
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
      .map(requestRow);
  });
  protected readonly visitGroups = this.groupAssignedVisits();

  private groupAssignedVisits() {
    const visits = scheduled
      .filter((visit) => visit.technicianAccountId === this.account?.id)
      .map(visitRow);
    return [...new Set(visits.map((visit) => visit.heading))].map((heading) => ({
      heading,
      visits: visits.filter((visit) => visit.heading === heading),
    }));
  }
}

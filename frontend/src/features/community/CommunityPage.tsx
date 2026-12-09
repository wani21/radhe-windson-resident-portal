import { useState, useEffect, useCallback } from 'react';
import {
  Vote,
  Calendar,
  PackageSearch,
  Sparkles,
  MessageSquarePlus,
  Plus,
  CheckCircle2,
  MapPin,
  Flag,
  Lock,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useDemoRoleStore } from '../../store/demoRoleStore';
import {
  communityService,
  CommunityEvent,
  CommunityPoll,
  DirectoryListing,
  LostFoundItem,
  LostFoundStatus,
  ResidentFeedback,
} from '../../services/communityService';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';

type CommunityTab = 'POLLS' | 'EVENTS' | 'LOST_FOUND' | 'DIRECTORY' | 'FEEDBACK';

export const CommunityPage = () => {
  const { user } = useAuthStore();
  const { getEffectiveRole, residentContext } = useDemoRoleStore();
  const effectiveRole = getEffectiveRole(user?.role);

  const isCommitteeOrAdmin =
    effectiveRole === 'SOCIETY_ADMIN' ||
    effectiveRole === 'COMMITTEE_MEMBER' ||
    effectiveRole === 'SOCIETY_MANAGER';
  const isSecurityOrAdmin =
    effectiveRole === 'SECURITY' ||
    effectiveRole === 'SOCIETY_ADMIN' ||
    effectiveRole === 'SOCIETY_MANAGER';

  const [tab, setTab] = useState<CommunityTab>(effectiveRole === 'SECURITY' ? 'LOST_FOUND' : 'POLLS');
  const [polls, setPolls] = useState<CommunityPoll[]>([]);
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [lostFound, setLostFound] = useState<LostFoundItem[]>([]);
  const [directory, setDirectory] = useState<DirectoryListing[]>([]);
  const [feedbacks, setFeedbacks] = useState<ResidentFeedback[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string[]>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // Create modals
  const [showPollModal, setShowPollModal] = useState(false);
  const [pollQ, setPollQ] = useState('');
  const [pollDesc, setPollDesc] = useState('');
  const [pollMulti, setPollMulti] = useState(false);
  const [pollOpt1, setPollOpt1] = useState('');
  const [pollOpt2, setPollOpt2] = useState('');
  const [pollOpt3, setPollOpt3] = useState('');

  const [showLostModal, setShowLostModal] = useState(false);
  const [lfKind, setLfKind] = useState<'LOST' | 'FOUND'>('LOST');
  const [lfName, setLfName] = useState('');
  const [lfDesc, setLfDesc] = useState('');
  const [lfLocation, setLfLocation] = useState('');
  const [lfContact, setLfContact] = useState('Security Desk Gate 1');

  const [showDirModal, setShowDirModal] = useState(false);
  const [dirTitle, setDirTitle] = useState('');
  const [dirCat, setDirCat] = useState<DirectoryListing['category']>('SKILL_SHARE');
  const [dirDesc, setDirDesc] = useState('');
  const [dirShowPhone, setDirShowPhone] = useState(false);

  const [showFbModal, setShowFbModal] = useState(false);
  const [fbCat, setFbCat] = useState<ResidentFeedback['category']>('FACILITY');
  const [fbSubject, setFbSubject] = useState('');
  const [fbDesc, setFbDesc] = useState('');
  const [fbPrivate, setFbPrivate] = useState(true);
  const [responseText, setResponseText] = useState<Record<string, string>>({});

  const voterKey =
    effectiveRole === 'RESIDENT' ? residentContext.flatNumber : `${effectiveRole}-${user?.email || 'demo'}`;

  const load = useCallback(async () => {
    const [p, e, lf, d, fb] = await Promise.all([
      communityService.getPolls(),
      communityService.getEvents(),
      communityService.getLostFound(),
      communityService.getDirectory(),
      communityService.getFeedback(residentContext.flatNumber, isCommitteeOrAdmin),
    ]);
    setPolls(p);
    setEvents(e);
    setLostFound(lf);
    setDirectory(d);
    setFeedbacks(fb);
  }, [residentContext.flatNumber, isCommitteeOrAdmin]);

  useEffect(() => {
    load();
    const h = () => load();
    window.addEventListener('rw:data-updated', h);
    return () => window.removeEventListener('rw:data-updated', h);
  }, [load]);

  const toggleOption = (poll: CommunityPoll, optId: string) => {
    setSelectedOptions((prev) => {
      const curr = prev[poll.id] || [];
      if (!poll.allowMultiple) return { ...prev, [poll.id]: [optId] };
      return {
        ...prev,
        [poll.id]: curr.includes(optId) ? curr.filter((x) => x !== optId) : [...curr, optId],
      };
    });
  };

  const handleVote = async (poll: CommunityPoll) => {
    setErr(null);
    const chosen = selectedOptions[poll.id] || [];
    if (chosen.length === 0) {
      setErr('Select at least one option before submitting your vote.');
      return;
    }
    try {
      await communityService.votePoll(poll.id, chosen, voterKey);
      setMsg('Thank you! Your vote has been recorded.');
      load();
    } catch (error: any) {
      setErr(error.message);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Resident Community Ecosystem</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Society polls, community event calendar, Lost &amp; Found, neighbourhood directory &amp; committee feedback
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isCommitteeOrAdmin && (
            <button onClick={() => setShowPollModal(true)} className="btn-secondary text-xs py-2 px-3 flex items-center gap-1 font-semibold">
              <Plus className="w-3.5 h-3.5" />
              <span>New Poll</span>
            </button>
          )}
          <button onClick={() => setShowLostModal(true)} className="btn-secondary text-xs py-2 px-3 flex items-center gap-1 font-semibold">
            <PackageSearch className="w-3.5 h-3.5" />
            <span>Report Lost/Found</span>
          </button>
          <button onClick={() => setShowFbModal(true)} className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1 font-bold">
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>Submit Suggestion</span>
          </button>
        </div>
      </div>

      <DemoModeBanner moduleName="Community & Neighbourhood Hub" storageInfo="All polls, RSVPs, Lost & Found workflows, and suggestions persist locally across roles." />

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex justify-between">
          <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" />{msg}</span>
          <button onClick={() => setMsg(null)} className="font-bold">✕</button>
        </div>
      )}
      {err && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex justify-between">
          <span>{err}</span>
          <button onClick={() => setErr(null)} className="font-bold">✕</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
        {[
          { key: 'POLLS' as const, label: `Polls (${polls.length})`, icon: Vote },
          { key: 'EVENTS' as const, label: `Event Calendar (${events.length})`, icon: Calendar },
          { key: 'LOST_FOUND' as const, label: `Lost & Found (${lostFound.length})`, icon: PackageSearch },
          { key: 'DIRECTORY' as const, label: `Neighbourhood Help (${directory.length})`, icon: Sparkles },
          { key: 'FEEDBACK' as const, label: `Suggestions (${feedbacks.length})`, icon: MessageSquarePlus },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                tab === t.key ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. POLLS */}
      {tab === 'POLLS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {polls.map((poll) => {
            const hasVoted = poll.votedUsers.includes(voterKey);
            const totalVotes = poll.options.reduce((s, o) => s + o.votes, 0);
            const chosen = selectedOptions[poll.id] || [];
            return (
              <div key={poll.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold border border-purple-200">
                    {poll.allowMultiple ? 'MULTIPLE CHOICE' : 'SINGLE CHOICE'}
                  </span>
                  <span className="text-slate-400">Closes: {poll.closesAt}</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{poll.question}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{poll.description}</p>
                </div>

                <div className="space-y-2 pt-1">
                  {poll.options.map((opt) => {
                    const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                    const isChecked = chosen.includes(opt.id);
                    return (
                      <div key={opt.id} className="space-y-1">
                        <label
                          className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                            isChecked ? 'border-accent-500 bg-accent-50/40' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {!hasVoted && (
                              <input
                                type={poll.allowMultiple ? 'checkbox' : 'radio'}
                                checked={isChecked}
                                onChange={() => toggleOption(poll, opt.id)}
                              />
                            )}
                            <span className="font-semibold text-slate-800">{opt.label}</span>
                          </div>
                          {(hasVoted || isCommitteeOrAdmin) && (
                            <span className="font-mono font-bold text-slate-700">{pct}% ({opt.votes})</span>
                          )}
                        </label>
                        {(hasVoted || isCommitteeOrAdmin) && (
                          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-accent-600 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-400">Total votes: {totalVotes}</span>
                  {hasVoted ? (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Vote Recorded
                    </span>
                  ) : (
                    <button onClick={() => handleVote(poll)} className="btn-primary py-1.5 px-4 text-xs font-bold">
                      Submit Vote
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. EVENTS */}
      {tab === 'EVENTS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events.map((ev) => {
            const rsvped = ev.rsvpList.includes(residentContext.flatNumber);
            return (
              <div key={ev.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">{ev.category}</span>
                  <span className="font-mono font-semibold text-slate-600">{ev.date} • {ev.time}</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{ev.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{ev.description}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-500 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {ev.location} • {ev.rsvpList.length} RSVPs</span>
                  <button
                    onClick={async () => {
                      await communityService.toggleRsvp(ev.id, residentContext.flatNumber);
                      load();
                    }}
                    className={`px-3.5 py-1.5 rounded-xl font-bold ${
                      rsvped ? 'bg-slate-100 text-slate-700 border border-slate-300' : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {rsvped ? 'Cancel RSVP' : 'RSVP / Interested'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. LOST & FOUND */}
      {tab === 'LOST_FOUND' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lostFound.map((item) => {
            const nextStatus: Record<LostFoundStatus, LostFoundStatus | null> = {
              REPORTED: 'CLAIM_REQUESTED',
              CLAIM_REQUESTED: 'VERIFIED',
              VERIFIED: 'RETURNED',
              RETURNED: 'CLOSED',
              CLOSED: null,
            };
            const next = nextStatus[item.status];
            return (
              <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    item.kind === 'FOUND' ? 'bg-teal-100 text-teal-800' : 'bg-amber-100 text-amber-800'
                  }`}>{item.kind}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">{item.status.replace('_', ' ')}</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{item.itemName}</h3>
                  <p className="text-slate-600 mt-1">{item.description}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 text-[11px] space-y-0.5 text-slate-600">
                  <div><strong>Location:</strong> {item.location} ({item.date})</div>
                  <div><strong>Contact:</strong> {item.contactMethod}</div>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  {item.status === 'REPORTED' && (
                    <button
                      onClick={async () => {
                        await communityService.advanceLostFound(item.id, 'CLAIM_REQUESTED', residentContext.flatNumber);
                        setMsg(`Claim request recorded for ${item.itemName}.`);
                        load();
                      }}
                      className="btn-secondary py-1.5 px-3 font-bold"
                    >
                      Request Claim
                    </button>
                  )}
                  {isSecurityOrAdmin && next && (
                    <button
                      onClick={async () => {
                        await communityService.advanceLostFound(item.id, next);
                        setMsg(`Status advanced to ${next}`);
                        load();
                      }}
                      className="btn-primary py-1.5 px-3 font-bold"
                    >
                      Mark {next.replace('_', ' ')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. NEIGHBOURHOOD DIRECTORY */}
      {tab === 'DIRECTORY' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 text-xs">
            <span className="text-slate-600">Phone numbers are hidden by default for resident privacy unless explicitly opted in.</span>
            <button onClick={() => setShowDirModal(true)} className="btn-primary py-1.5 px-3 font-bold">+ Post Listing</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {directory.map((d) => (
              <div key={d.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold text-[10px]">{d.category.replace('_', ' ')}</span>
                  <button
                    onClick={async () => {
                      await communityService.reportDirectoryListing(d.id);
                      setMsg('Listing flagged for committee moderation.');
                      load();
                    }}
                    className="text-slate-400 hover:text-rose-600 flex items-center gap-1 text-[11px]"
                  >
                    <Flag className="w-3 h-3" /> Report ({d.reportedCount})
                  </button>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{d.title}</h3>
                <p className="text-slate-600">{d.description}</p>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-[11px] text-slate-500">
                  <span>Posted by {d.postedByName} ({d.flatNumber})</span>
                  <span>{d.showContactPublicly && d.contactInfo ? d.contactInfo : 'Contact via Society Intercom'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. FEEDBACK & SUGGESTIONS */}
      {tab === 'FEEDBACK' && (
        <div className="space-y-3">
          {feedbacks.map((fb) => (
            <div key={fb.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">{fb.category}</span>
                  {fb.isPrivate && (
                    <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-bold text-[10px] flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Private to Committee
                    </span>
                  )}
                </div>
                <span className="font-bold text-emerald-700">{fb.status.replace('_', ' ')}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{fb.subject}</h3>
              <p className="text-slate-600">{fb.description}</p>
              {fb.committeeResponse && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                  <strong>Committee Response:</strong> {fb.committeeResponse}
                </div>
              )}
              {isCommitteeOrAdmin && (
                <div className="flex gap-2 pt-2">
                  <input
                    value={responseText[fb.id] || ''}
                    onChange={(e) => setResponseText((p) => ({ ...p, [fb.id]: e.target.value }))}
                    placeholder="Write official committee response..."
                    className="form-input text-xs flex-1"
                  />
                  <button
                    onClick={async () => {
                      await communityService.respondFeedback(fb.id, responseText[fb.id] || 'Reviewed by Committee', 'RESOLVED');
                      load();
                    }}
                    className="btn-primary py-1.5 px-3 font-bold"
                  >
                    Respond &amp; Resolve
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Poll Modal */}
      {showPollModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Create Community Poll</h3>
              <button onClick={() => setShowPollModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const opts = [pollOpt1, pollOpt2, pollOpt3].map((s) => s.trim()).filter(Boolean);
                if (!pollQ.trim() || opts.length < 2) return;
                await communityService.createPoll({
                  question: pollQ,
                  description: pollDesc,
                  allowMultiple: pollMulti,
                  closesAt: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
                  options: opts,
                  createdBy: effectiveRole,
                });
                setShowPollModal(false);
                setPollQ('');
                setPollDesc('');
                setPollOpt1('');
                setPollOpt2('');
                setPollOpt3('');
                load();
              }}
              className="space-y-3"
            >
              <input value={pollQ} onChange={(e) => setPollQ(e.target.value)} placeholder="Poll question *" className="form-input text-xs" required />
              <input value={pollDesc} onChange={(e) => setPollDesc(e.target.value)} placeholder="Context description" className="form-input text-xs" />
              <label className="flex items-center gap-2"><input type="checkbox" checked={pollMulti} onChange={(e) => setPollMulti(e.target.checked)} /> Allow multiple selections</label>
              <input value={pollOpt1} onChange={(e) => setPollOpt1(e.target.value)} placeholder="Option 1 *" className="form-input text-xs" required />
              <input value={pollOpt2} onChange={(e) => setPollOpt2(e.target.value)} placeholder="Option 2 *" className="form-input text-xs" required />
              <input value={pollOpt3} onChange={(e) => setPollOpt3(e.target.value)} placeholder="Option 3 (Optional)" className="form-input text-xs" />
              <div className="flex justify-end gap-2"><button type="submit" className="btn-primary py-2 px-4 font-bold">Launch Poll</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Lost & Found Modal */}
      {showLostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Report Lost or Found Item</h3>
              <button onClick={() => setShowLostModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await communityService.createLostFound({
                  kind: lfKind,
                  itemName: lfName,
                  description: lfDesc,
                  location: lfLocation,
                  date: new Date().toISOString().split('T')[0],
                  contactMethod: lfContact,
                  reportedBy: residentContext.fullName,
                });
                setShowLostModal(false);
                setLfName('');
                setLfDesc('');
                setLfLocation('');
                setTab('LOST_FOUND');
                load();
              }}
              className="space-y-3"
            >
              <select value={lfKind} onChange={(e) => setLfKind(e.target.value as 'LOST' | 'FOUND')} className="form-input text-xs">
                <option value="LOST">Lost Item</option>
                <option value="FOUND">Found Item</option>
              </select>
              <input value={lfName} onChange={(e) => setLfName(e.target.value)} placeholder="Item name *" className="form-input text-xs" required />
              <input value={lfLocation} onChange={(e) => setLfLocation(e.target.value)} placeholder="Location lost/found *" className="form-input text-xs" required />
              <textarea rows={2} value={lfDesc} onChange={(e) => setLfDesc(e.target.value)} placeholder="Description *" className="form-input text-xs" required />
              <input value={lfContact} onChange={(e) => setLfContact(e.target.value)} placeholder="Preferred contact method" className="form-input text-xs" />
              <div className="flex justify-end"><button type="submit" className="btn-primary py-2 px-4 font-bold">Post Entry</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Directory Listing Modal */}
      {showDirModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Post to Neighbourhood Help</h3>
              <button onClick={() => setShowDirModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await communityService.postDirectory({
                  title: dirTitle,
                  category: dirCat,
                  description: dirDesc,
                  postedByName: residentContext.fullName,
                  flatNumber: residentContext.flatNumber,
                  showContactPublicly: dirShowPhone,
                  contactInfo: dirShowPhone ? residentContext.phone : undefined,
                });
                setShowDirModal(false);
                setDirTitle('');
                setDirDesc('');
                setTab('DIRECTORY');
                load();
              }}
              className="space-y-3"
            >
              <select value={dirCat} onChange={(e) => setDirCat(e.target.value as DirectoryListing['category'])} className="form-input text-xs">
                <option value="SKILL_SHARE">Skill Share</option>
                <option value="RECOMMENDATION">Local Recommendation</option>
                <option value="ACTIVITY">Resident Activity</option>
                <option value="LOCAL_SERVICE">Local Service</option>
              </select>
              <input value={dirTitle} onChange={(e) => setDirTitle(e.target.value)} placeholder="Title *" className="form-input text-xs" required />
              <textarea rows={2} value={dirDesc} onChange={(e) => setDirDesc(e.target.value)} placeholder="Details *" className="form-input text-xs" required />
              <label className="flex items-center gap-2"><input type="checkbox" checked={dirShowPhone} onChange={(e) => setDirShowPhone(e.target.checked)} /> Display my contact number publicly (off by default)</label>
              <div className="flex justify-end"><button type="submit" className="btn-primary py-2 px-4 font-bold">Publish Listing</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFbModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Submit Suggestion to Committee</h3>
              <button onClick={() => setShowFbModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await communityService.submitFeedback({
                  category: fbCat,
                  subject: fbSubject,
                  description: fbDesc,
                  submittedBy: residentContext.fullName,
                  flatNumber: residentContext.flatNumber,
                  isPrivate: fbPrivate,
                });
                setShowFbModal(false);
                setFbSubject('');
                setFbDesc('');
                setTab('FEEDBACK');
                setMsg('Suggestion submitted to Managing Committee.');
                load();
              }}
              className="space-y-3"
            >
              <select value={fbCat} onChange={(e) => setFbCat(e.target.value as ResidentFeedback['category'])} className="form-input text-xs">
                <option value="FACILITY">Facility</option>
                <option value="SECURITY">Security</option>
                <option value="FINANCE">Finance</option>
                <option value="GENERAL">General</option>
              </select>
              <input value={fbSubject} onChange={(e) => setFbSubject(e.target.value)} placeholder="Subject *" className="form-input text-xs" required />
              <textarea rows={3} value={fbDesc} onChange={(e) => setFbDesc(e.target.value)} placeholder="Suggestion details *" className="form-input text-xs" required />
              <label className="flex items-center gap-2"><input type="checkbox" checked={fbPrivate} onChange={(e) => setFbPrivate(e.target.checked)} /> Keep suggestion private (visible only to you &amp; committee)</label>
              <div className="flex justify-end"><button type="submit" className="btn-primary py-2 px-4 font-bold">Submit</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

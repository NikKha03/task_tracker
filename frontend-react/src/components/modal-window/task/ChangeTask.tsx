import { useState, useContext, useEffect, Dispatch, SetStateAction } from 'react';
import { AppContext } from '../../../context/AppContext';
import SelectFromMembers from '../../task/SelectFromMembers';
import TaskStatus from '../../task/TaskStatus';
import { Creator } from '../../task/Creator';
import '../../../styles/TaskPanel.css';
import { MDBBtn, MDBIcon, MDBModal } from 'mdb-react-ui-kit';
import api from '../../../api/ApiHandlers';
import { AuthContext } from '../../../context/AuthContext';
import { IUserProjects } from '@/schemes/IProject';
import { useSearchParams } from 'react-router-dom';

export default function ChangeTask({
    task,
    topRightModal,
    setTopRightModal,
}: {
    task: any;
    topRightModal: boolean;
    setTopRightModal: Dispatch<SetStateAction<boolean>>;
}) {
    let [searchParams] = useSearchParams();
    const { setTaskTrigger } = useContext(AppContext);
    const { projects }: { projects: IUserProjects } = useContext(AuthContext);
    const [implementer, setImplementer] = useState(null);
    const [status, setStatus] = useState('AWAITING_COMPLETION');
    const [project, setProject] = useState(searchParams.get('project') ? Number(searchParams.get('project')) : null);
    const [board, setBoard] = useState(searchParams.get('tab') ? Number(searchParams.get('tab')) : null);
    const [urls, setUrls] = useState([]);
    const [tags, setTags] = useState([]);

    const changeTask = (
        taskId: number,
        header: FormDataEntryValue,
        comment: FormDataEntryValue,
        deadline: FormDataEntryValue,
        taskStatus: any,
        implementer: any,
        project: number,
        board: number,
        makeUrlsObj: any,
        makeTagsObj: any,
    ) => {
        //TODO: надо вносить изменения в api для project и board
        api.changeTask(taskId, {
            header: header,
            comment: comment,
            deadline: !deadline ? null : deadline + ' 00:00',
            taskStatus: taskStatus,
            implementer: !implementer ? null : implementer,
            urlsObj: makeUrlsObj,
            tags: makeTagsObj,
        }).then((isChanged) => {
            if (isChanged) {
                setTaskTrigger(true);
                setTopRightModal(false);
            }
        });
    };

    const deleteTask = (taskId: number) => {
        api.deleteTask(taskId).then((isDeleted) => {
            if (isDeleted) {
                setTaskTrigger(true);
                setTopRightModal(false);
            }
        });
    };

    const getProjectTabs = (projectId: number) => {
        return projects.myProjects.find((project) => project.projectId === projectId)?.tabs ?? [];
    };

    const handleProjectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setProject(Number(event.target.value));
    };

    const handleBoardChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setBoard(Number(event.target.value));
    };

    const handleSubmitSave = (event: any) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);

        let startValue = '';
        urls.forEach((url) => (startValue += `${startValue.length < 1 ? '' : ', '}"${url}"`));
        const makeUrlsObj = '{ "urls": [' + startValue + '] }';

        let startValueTag = '';
        tags.forEach((tag) => (startValueTag += `${startValueTag.length < 1 ? '' : ', '}"${tag}"`));
        const makeTagsObj = '{ "tags": [' + startValueTag + '] }';

        changeTask(task.taskId, data.get('header'), data.get('comment'), data.get('deadline'), status, implementer, project, board, makeUrlsObj, makeTagsObj);
    };

    useEffect(() => {
        if (task) {
            setImplementer(task.implementer === null ? '' : task.implementer);
            setStatus(task.taskStatus);

            if (task.urlsObj !== null) {
                const fixedUrlsObj = JSON.parse(task.urlsObj);
                setUrls(fixedUrlsObj.urls);
            } else {
                setUrls([]);
            }

            if (task.tags !== null) {
                const fixedTagsObj = JSON.parse(task.tags);
                setTags(fixedTagsObj.tags);
            } else {
                setTags([]);
            }
        }
    }, [task]);

    return (
        <>
            {task === null ? null : (
                <MDBModal staticBackdrop animationDirection="right" open={topRightModal} onClose={() => setTopRightModal(false)}>
                    <div className="task-panel">
                        <div className="header">
                            <h2>Редактировать задачу</h2>
                            <MDBBtn className="btn-close btn-close-white" color="none" onClick={() => setTopRightModal(false)}></MDBBtn>
                        </div>

                        <form className="task-form" style={{ height: '100%', position: 'relative' }} onSubmit={handleSubmitSave}>
                            <div className="content">
                                <div className="field">
                                    <label>Заголовок</label>
                                    <input style={{ height: '2.25rem' }} name="header" type="text" autoComplete="off" defaultValue={task.header} />
                                </div>
                                <div className="field">
                                    <label>Описание</label>
                                    <textarea className="selector" style={{ height: '10rem' }} name="comment" defaultValue={task.comment} />
                                </div>
                                <div className="field">
                                    <label>Дедлайн</label>
                                    <input
                                        id="date"
                                        name="deadline"
                                        type="date"
                                        autoComplete="off"
                                        defaultValue={task?.deadline ? task.deadline.substring(0, 10) : ''}
                                        className="selector"
                                        style={{ width: '100%', height: '2.25rem' }}
                                    />
                                </div>
                                <div className="field">
                                    <label>Исполнитель</label>
                                    <SelectFromMembers member={implementer} setMember={setImplementer} />
                                </div>
                                <Creator username={task.creator} />
                                <div className="field">
                                    <label>Статус</label>
                                    <TaskStatus status={status} setStatus={setStatus} />
                                </div>
                                <div className="field">
                                    <label>Проект</label>
                                    <select value={project} disabled={!project} onChange={handleProjectChange}>
                                        <option value="" id="emptyOption" hidden disabled selected></option>
                                        {projects.myProjects.map((project, i) => (
                                            <option key={i} value={project.projectId}>
                                                {project.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="field">
                                    <label>Доска</label>
                                    <select value={board} disabled={!board} onChange={handleBoardChange}>
                                        <option value="" id="emptyOption" hidden disabled selected></option>
                                        {getProjectTabs(project).map((tab, i) => (
                                            <option key={i} value={tab.tabId}>
                                                {tab.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="footer">
                                <MDBBtn type="submit" color="success" style={{ width: 'calc(100% - 4.5rem)', boxShadow: 'none', borderRadius: '4px' }}>
                                    Сохранить
                                </MDBBtn>
                                <MDBBtn
                                    type="button"
                                    style={{ width: '4rem', marginLeft: '0.5rem', boxShadow: 'none', borderRadius: '4px' }}
                                    color="danger"
                                    onClick={() => deleteTask(task.taskId)}
                                >
                                    <MDBIcon far icon="trash-alt" />
                                </MDBBtn>
                            </div>
                        </form>
                    </div>
                </MDBModal>
            )}
        </>
    );
}
